import { useState } from 'react'
import { isSyncAvailable, signInWithGoogle, signOutUser } from '../firebase.js'

// 同期の状態表示と、Google ログイン・ログアウトのボタン
function SyncBar({ user, synced, syncError }) {
  const [signInError, setSignInError] = useState(null)

  if (!isSyncAvailable) return null

  const signIn = async () => {
    setSignInError(null)
    try {
      await signInWithGoogle()
    } catch (error) {
      setSignInError(error)
    }
  }

  const error = signInError ?? syncError

  return (
    <div className="sync-bar">
      {user === undefined && <span className="sync-status">ログイン状態を確認中…</span>}
      {user === null && (
        <>
          <span className="sync-status">この端末だけに保存しています</span>
          <button type="button" className="sync-button" onClick={signIn}>
            Google でログインして同期
          </button>
        </>
      )}
      {user && (
        <>
          {synced ? (
            <span className="sync-status sync-on">{user.email ?? user.displayName} で同期中</span>
          ) : (
            <span className="sync-status sync-waiting">最新の情報を確認中…（終わるまで変更できません）</span>
          )}
          <button type="button" className="sync-button secondary" onClick={signOutUser}>
            ログアウト
          </button>
        </>
      )}
      {error && (
        <p className="sync-error" role="alert">
          同期でエラーが発生しました（{error.code ?? error.message}）。電波の状態を確認して、ページを再読み込みしてください。
        </p>
      )}
    </div>
  )
}

export default SyncBar
