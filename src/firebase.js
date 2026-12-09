import { initializeApp } from 'firebase/app'
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth'
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore'
import firebaseConfig from './firebaseConfig.js'

// 設定値が入っているときだけ同期機能を使う
export const isSyncAvailable = Boolean(firebaseConfig.apiKey)

const app = isSyncAvailable ? initializeApp(firebaseConfig) : null

export const auth = app ? getAuth(app) : null

// 端末内にもキャッシュするので、電波がないときも表示・編集でき、つながったら送られる
export const db = app
  ? initializeFirestore(app, {
      ignoreUndefinedProperties: true,
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    })
  : null

// Google でログイン。ポップアップが止められたときは画面ごと切り替える方式で行う
export const signInWithGoogle = async () => {
  const provider = new GoogleAuthProvider()
  try {
    await signInWithPopup(auth, provider)
  } catch (error) {
    if (error.code === 'auth/popup-blocked') {
      await signInWithRedirect(auth, provider)
      return
    }
    // 利用者が自分でポップアップを閉じた場合はエラーにしない
    if (error.code === 'auth/popup-closed-by-user' || error.code === 'auth/cancelled-popup-request') {
      return
    }
    throw error
  }
}

export const signOutUser = () => signOut(auth)
