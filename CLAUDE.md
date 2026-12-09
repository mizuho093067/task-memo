# CLAUDE.md

このファイルは、このリポジトリで作業する Claude Code への指示をまとめたものです。

## プロジェクト概要

- プロジェクト名: task-memo
- 概要: タスクを追加・完了切り替え・削除できるタスク管理アプリ「タスクメモ」（スマホでの利用が中心）

## 技術スタック

| 分類 | 内容 |
| --- | --- |
| 言語 | JavaScript（ES Modules）/ JSX。TypeScript は使っていない |
| UI ライブラリ | React 19（関数コンポーネント + Hooks。クラスコンポーネントは使わない） |
| ビルドツール | Vite 8（`@vitejs/plugin-react`） |
| スタイル | 素の CSS（`src/index.css` に全体、`src/App.css` にアプリ固有）。CSS フレームワークは使っていない |
| 並べ替え（ドラッグ） | dnd-kit（`@dnd-kit/core` / `sortable` / `modifiers` / `utilities`）。マウス・タッチ・キーボード対応 |
| 祝日判定 | `@holiday-jp/holiday_jp`（日本の祝日・振替休日のデータ入り） |
| データ保存 | 未ログイン時はブラウザの localStorage（キー: `task-memo.tasks`）。Google ログイン中は Firebase Firestore の `users/{uid}`（`tasks` 配列）に保存し、端末間でリアルタイム同期 |
| 認証 | Firebase Authentication（Google ログイン） |
| Lint | oxlint（設定: `.oxlintrc.json`。Hooks のルール違反はエラー） |
| ホスティング | GitHub Pages（GitHub Actions で自動デプロイ） |

### ファイル構成

- `src/main.jsx` — エントリーポイント（`App` を描画）
- `src/App.jsx` — 画面全体とタスクの状態管理（追加・完了切り替え・削除・期限変更、localStorage への保存）
- `src/deadlines.js` — 期限の選択肢（S / 日付 / W / M / Y / F / ★確認）と、マークの文字・色（曜日・祝日判定）、期限の早い順の並べ替え（`sortByDeadline`）
- `src/useSyncedTasks.js` — タスク一覧の保存先を切り替えるフック（未ログイン: localStorage / ログイン中: Firestore を購読）。ログイン時に端末内のタスクをクラウドへ足す
- `src/firebase.js` — Firebase の初期化と Google ログイン・ログアウト
- `src/firebaseConfig.js` — Firebase の設定値（公開して問題ない値）。空の間は同期機能を出さない
- `firestore.rules` — Firestore のセキュリティルール（本人のデータだけ読み書き可）。変更したら Firebase コンソールにも反映する
- `src/trash.js` — 削除済みの判定（`deletedAt` = 削除日時）と、7日で自動削除するための期限計算
- `src/components/TrashList.jsx` — 削除済みの一覧（元に戻す・完全に削除）
- `src/components/SyncBar.jsx` — 同期の状態表示とログイン・ログアウトのボタン
- `src/components/DeadlinePicker.jsx` — 期限を1つ選ぶ欄（追加フォームと期限変更の両方で使う）
- `src/components/TaskList.jsx` — タスク1列分の一覧とドラッグ並べ替え。通常のタスクと ★確認 の2列で使う（PC は「タスク・★確認・削除済み」の3列、スマホは横スワイプで1列ずつ）
- `src/components/TaskItem.jsx` — タスク1件の表示。マークをタップすると期限を選び直せる。削除の左のつまみでドラッグ並べ替え（つまみに触れている間はスクロール・横スワイプを止める）
- `src/App.css` — アプリのスタイル
- `src/index.css` — ページ全体の基本スタイル

## 開発コマンド

- `npm install` — 依存パッケージのインストール
- `npm run dev` — 開発サーバー起動（http://localhost:5173）
- `npm run build` — 本番ビルド（`dist/` に出力）
- `npm run lint` — Lint 実行

## デプロイ先

https://mizuho093067.github.io/task-memo/

- `main` へのプッシュで GitHub Actions（`.github/workflows/deploy.yml`）が GitHub Pages に自動デプロイする
- `vite.config.js` の `base: '/task-memo/'` はリポジトリ名に合わせた設定なので変更しない（開発サーバーも http://localhost:5173/task-memo/ になる）

## コーディング規約

- 既存コードのスタイル・命名規則に合わせる
- 変更は目的に沿った最小限の範囲にとどめる
- 不要になったコードやファイルは残さない

### コンポーネントの命名規約

| 対象 | 規則 | 例 |
| --- | --- | --- |
| コンポーネント名 | PascalCase | `App`、`TaskItem` |
| コンポーネントのファイル | コンポーネント名と同じ PascalCase + `.jsx` | `App.jsx`、`TaskItem.jsx` |
| コンポーネント専用の CSS | コンポーネントと同じ名前 + `.css` で、同じ階層に置く | `App.css`、`TaskItem.css` |
| CSS のクラス名 | kebab-case。状態は別クラスを付け足す | `task-list`、`add-form`、`task done` |
| state | 名詞 + `set` で始まる更新関数 | `[tasks, setTasks]`、`[text, setText]` |
| イベント処理などの関数 | 動詞 + 名詞の camelCase | `addTask`、`toggleTask`、`deleteTask` |
| 定数 | UPPER_SNAKE_CASE | `STORAGE_KEY` |
| localStorage のキー | `task-memo.` + 内容 | `task-memo.tasks` |

- 1ファイル1コンポーネントとし、`export default` で書き出す
- 新しくコンポーネントを分けるときは `src/components/` に置く（`App.jsx` は `src/` 直下のまま）
- 画面に表示する文言は日本語で書く

## Git運用ルール

- **コードを変更するたびに、必ずコミットして GitHub にプッシュすること。**
  - 1つのまとまった変更が終わるごとに `git add` → `git commit` → `git push` を行う
  - 変更を溜め込まず、こまめにプッシュする
- コミットメッセージは日本語で、変更内容が分かるように簡潔に書く
  - 例: `タスク一覧の表示を追加`、`メモ保存時のバグを修正`
- 1コミットには1つの目的の変更だけを含める
- `.env` や認証情報など、秘密情報を含むファイルはコミットしない（`.gitignore` に追加する）
- プッシュに失敗した場合は、原因（コンフリクト・認証エラーなど）を確認してユーザーに報告する。`--force` でのプッシュは行わない
