// Firebase コンソール（プロジェクトの設定 → マイアプリ）に表示される設定値。
// ここが空（apiKey がない）の間は同期機能を出さず、端末内（localStorage）だけに保存する。
// ※ この値は公開して問題ないもの。データはログインした本人しか読み書きできないよう
//   Firestore のセキュリティルール（firestore.rules）で守っている
const firebaseConfig = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: '',
}

export default firebaseConfig
