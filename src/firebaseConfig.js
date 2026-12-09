// Firebase コンソール（プロジェクトの設定 → マイアプリ）に表示される設定値。
// 空（apiKey がない）にすると同期機能を出さず、端末内（localStorage）だけに保存する。
// ※ この値は公開して問題ないもの。データはログインした本人しか読み書きできないよう
//   Firestore のセキュリティルール（firestore.rules）で守っている
const firebaseConfig = {
  apiKey: 'AIzaSyDOkCkqLR9TM2HaleQBtpwABr5heTEHObw',
  authDomain: 'task-memo-12608.firebaseapp.com',
  projectId: 'task-memo-12608',
  storageBucket: 'task-memo-12608.firebasestorage.app',
  messagingSenderId: '770780141046',
  appId: '1:770780141046:web:b54b4f51e4649b0befa3d7',
}

export default firebaseConfig
