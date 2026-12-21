import { onAuthStateChanged } from 'firebase/auth'
import { doc, onSnapshot, runTransaction, setDoc } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { auth, db } from './firebase.js'

// 端末内（localStorage）の保存先。tasks: タスク一覧 / tabs: 個別メモのタブ一覧
const STORAGE_KEYS = { tasks: 'task-memo.tasks', tabs: 'task-memo.tabs' }
const FIELDS = Object.keys(STORAGE_KEYS)

// 端末内に保存した一覧を読み込む。データが壊れている場合は空の一覧
const loadLocalList = (field) => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS[field]))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

const loadLocalData = () => ({ tasks: loadLocalList('tasks'), tabs: loadLocalList('tabs') })

const readList = (snapshot, field) => {
  const list = snapshot.exists() ? snapshot.data()[field] : null
  return Array.isArray(list) ? list : []
}

// id が同じものは cloud を優先し、local にしかないものを後ろに足す
const mergeById = (cloud, local) => {
  const ids = new Set(cloud.map((item) => item.id))
  return [...cloud, ...local.filter((item) => !ids.has(item.id))]
}

// タスクとタブの保存先を切り替えるフック。
// - ログインしていない: 端末内（localStorage）に保存
// - Google でログイン中: Firestore の users/{uid}（tasks / tabs の2つの配列）に保存し、他の端末の変更もすぐ反映
// ログインした時点で端末内にあったデータは、クラウドの一覧の後ろに足してから端末内を空にする。
// 開いた直後は端末内のキャッシュ（古いかもしれない）が先に届くので、サーバーの最新のデータが届くまで（synced）は
// 書き込まない。古いデータのまま書き込むと、ほかの端末で入れた新しい内容が消えてしまうため
export function useSyncedData() {
  // undefined はログイン状態の確認中
  const [user, setUser] = useState(auth ? undefined : null)
  const [data, setDataState] = useState(loadLocalData)
  const [cloudLoaded, setCloudLoaded] = useState(false)
  // サーバーの最新のデータを表示しているか（キャッシュだけのときや、電波がないときは false）
  const [synced, setSynced] = useState(false)
  const [syncError, setSyncError] = useState(null)

  useEffect(() => {
    if (!auth) return
    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser)
      setCloudLoaded(false)
      setSynced(false)
      setSyncError(null)
      // ログアウトしたら端末内のデータ（ログイン時に空にしているので通常は空）を表示
      if (!nextUser) setDataState(loadLocalData())
    })
  }, [])

  // ログイン中はクラウドのデータを購読する
  useEffect(() => {
    if (!user) return
    const ref = doc(db, 'users', user.uid)
    let unsubscribe = () => {}
    let cancelled = false

    const start = async () => {
      const local = loadLocalData()
      if (local.tasks.length > 0 || local.tabs.length > 0) {
        try {
          // サーバー上の最新のデータを読んでから、まだないものだけを足す
          await runTransaction(db, async (transaction) => {
            const snapshot = await transaction.get(ref)
            transaction.set(ref, {
              tasks: mergeById(readList(snapshot, 'tasks'), local.tasks),
              tabs: mergeById(readList(snapshot, 'tabs'), local.tabs),
            })
          })
          FIELDS.forEach((field) => localStorage.removeItem(STORAGE_KEYS[field]))
        } catch (error) {
          // 電波がないときなど。端末内のデータは残し、次にログインしたときにもう一度足す
          setSyncError(error)
        }
      }
      if (cancelled) return
      unsubscribe = onSnapshot(
        ref,
        // キャッシュからか、サーバーからかが変わったときにも知らせてもらう
        { includeMetadataChanges: true },
        (snapshot) => {
          setDataState({ tasks: readList(snapshot, 'tasks'), tabs: readList(snapshot, 'tabs') })
          setCloudLoaded(true)
          setSynced(!snapshot.metadata.fromCache)
        },
        (error) => setSyncError(error),
      )
    }

    start()
    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [user])

  // ログインしていない間は端末内に保存する
  useEffect(() => {
    if (user !== null) return
    FIELDS.forEach((field) => localStorage.setItem(STORAGE_KEYS[field], JSON.stringify(data[field])))
  }, [user, data])

  // 一覧を更新する。変える一覧だけを渡す（例: saveData({ tasks })）。ログイン中はクラウドにも書き込む。
  // ログイン中に最新のデータがまだ届いていないときは、変更しない（false を返す）
  const saveData = (changes) => {
    if (user && !synced) {
      window.alert('最新の情報を読み込んでいるところです。電波のある所で、少し待ってからもう一度お試しください。')
      return false
    }
    setDataState((current) => ({ ...current, ...changes }))
    if (user) {
      // merge: 渡した一覧だけを書き換え、もう一方はそのまま残す
      setDoc(doc(db, 'users', user.uid), changes, { merge: true }).catch(setSyncError)
    }
    return true
  }

  const loading = user === undefined || (Boolean(user) && !cloudLoaded)

  return { tasks: data.tasks, tabs: data.tabs, saveData, user, loading, synced: !user || synced, syncError }
}
