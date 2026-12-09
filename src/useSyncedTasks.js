import { onAuthStateChanged } from 'firebase/auth'
import { doc, onSnapshot, runTransaction, setDoc } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { auth, db } from './firebase.js'

const STORAGE_KEY = 'task-memo.tasks'

// 端末内に保存したタスクを読み込む。データが壊れている場合は空の一覧
const loadLocalTasks = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

const readTasks = (snapshot) => {
  const tasks = snapshot.exists() ? snapshot.data().tasks : null
  return Array.isArray(tasks) ? tasks : []
}

// タスク一覧の保存先を切り替えるフック。
// - ログインしていない: 端末内（localStorage）に保存
// - Google でログイン中: Firestore の users/{uid} に保存し、他の端末の変更もすぐ反映
// ログインした時点で端末内にあったタスクは、クラウドの一覧の後ろに足してから端末内を空にする
export function useSyncedTasks() {
  // undefined はログイン状態の確認中
  const [user, setUser] = useState(auth ? undefined : null)
  const [tasks, setTasksState] = useState(loadLocalTasks)
  const [cloudLoaded, setCloudLoaded] = useState(false)
  const [syncError, setSyncError] = useState(null)

  useEffect(() => {
    if (!auth) return
    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser)
      setCloudLoaded(false)
      setSyncError(null)
      // ログアウトしたら端末内のタスク（ログイン時に空にしているので通常は空）を表示
      if (!nextUser) setTasksState(loadLocalTasks())
    })
  }, [])

  // ログイン中はクラウドの一覧を購読する
  useEffect(() => {
    if (!user) return
    const ref = doc(db, 'users', user.uid)
    let unsubscribe = () => {}
    let cancelled = false

    const start = async () => {
      const localTasks = loadLocalTasks()
      if (localTasks.length > 0) {
        try {
          // サーバー上の最新の一覧を読んでから、まだないタスクだけを足す
          await runTransaction(db, async (transaction) => {
            const cloudTasks = readTasks(await transaction.get(ref))
            const cloudIds = new Set(cloudTasks.map((t) => t.id))
            const newTasks = localTasks.filter((t) => !cloudIds.has(t.id))
            transaction.set(ref, { tasks: [...cloudTasks, ...newTasks] })
          })
          localStorage.removeItem(STORAGE_KEY)
        } catch (error) {
          // 電波がないときなど。端末内のタスクは残し、次にログインしたときにもう一度足す
          setSyncError(error)
        }
      }
      if (cancelled) return
      unsubscribe = onSnapshot(
        ref,
        (snapshot) => {
          setTasksState(readTasks(snapshot))
          setCloudLoaded(true)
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
    if (user === null) localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [user, tasks])

  // 一覧を更新する。ログイン中はクラウドにも書き込む
  const setTasks = (nextTasks) => {
    setTasksState(nextTasks)
    if (user) {
      setDoc(doc(db, 'users', user.uid), { tasks: nextTasks }).catch(setSyncError)
    }
  }

  const loading = user === undefined || (Boolean(user) && !cloudLoaded)

  return { tasks, setTasks, user, loading, syncError }
}
