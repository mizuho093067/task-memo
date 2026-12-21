# CLAUDE.md

このファイルは、このリポジトリで作業する Claude Code への指示をまとめたものです。

## プロジェクト概要

- プロジェクト名: task-memo
- 概要: タスク管理アプリ「タスクメモ」（スマホでの利用が中心）。画面上部の切り替え（日付順: ピンク / 個別: 水色 / メモ: 黄色 / 年間: 緑）で4種類のメモを使う
  - **日付順メモ**: 期限（S / 日付 / W / M / Y / F / ★確認）付きのタスク。追加のたびに期限の早い順に並ぶ。ページは「タスク・★確認・いつか（F）・削除済み」（PC は4列）
  - **個別メモ**: 自分で作ったタブごとのシンプルなリスト（期限なし）。新しい項目はタブの一番上に入る。タブは最後に使った順に並ぶ（並び替えは開いたとき・別アプリから戻ったときだけ）
  - **メモ**: 長い文章も書けるメモ。右下の「＋」で画面いっぱいの書く画面を開き、「← 戻る」「OK」・端末の戻る操作で一覧の一番上に追加（書きかけは `task-memo.noteDraft` に一時保存）。一覧は最初の1行だけ、タップでその場に全文が開いて書き直せる（つまみと削除は右上に重ね、全文はその下まで横幅いっぱい）。各行はつまみと削除だけ
  - **年間**: 毎年決まっているタスク。1月〜12月のタブに、日にち（1〜31日 / 上旬・中旬・下旬）付きで入れる。月の中は日にち順（上旬 → 1〜15日 → 中旬 → 16日〜 → 下旬）。2か月先の月末までに来るものは、開いたときに日付順メモへ日付指定のタスクとして入る（旬は旬の最初の日。入れたタスクは `fromYearly: true` で日付のマークが緑。入れた年は `insertedYears` に記録し、同じ年には二度入れない）
  - タスクも改行できる（追加欄・書き直しとも、書いた分だけ縦に伸びる入力欄。改行は Enter、PC は Ctrl+Enter でも追加・保存）。一覧では最初の1行だけ（続きがあれば「…」）
  - タスク・メモとも、文字をタップするとその場で書き直せる（書き直し中は全文が見える高さの入力欄）。完了のチェックはない（不要なものは削除）
  - 削除済みは4つで共通の1ページ。削除から7日で自動的に消える

## 技術スタック

| 分類 | 内容 |
| --- | --- |
| 言語 | JavaScript（ES Modules）/ JSX。TypeScript は使っていない |
| UI ライブラリ | React 19（関数コンポーネント + Hooks。クラスコンポーネントは使わない） |
| ビルドツール | Vite 8（`@vitejs/plugin-react`） |
| スタイル | 素の CSS（`src/index.css` に全体、`src/App.css` にアプリ固有）。CSS フレームワークは使っていない |
| 並べ替え（ドラッグ） | dnd-kit（`@dnd-kit/core` / `sortable` / `modifiers` / `utilities`）。マウス・タッチ・キーボード対応 |
| 祝日判定 | `@holiday-jp/holiday_jp`（日本の祝日・振替休日のデータ入り） |
| データ保存 | 未ログイン時はブラウザの localStorage（キー: `task-memo.tasks` / `task-memo.tabs`）。Google ログイン中は Firebase Firestore の `users/{uid}`（`tasks` 配列と `tabs` 配列。書き込みは `merge` で片方ずつ）に保存し、端末間でリアルタイム同期。表示中のメモの種類（`date` / `memo` / `note` / `yearly`）は端末ごとに `task-memo.mode` |
| 認証 | Firebase Authentication（Google ログイン） |
| Lint | oxlint（設定: `.oxlintrc.json`。Hooks のルール違反はエラー） |
| ホスティング | GitHub Pages（GitHub Actions で自動デプロイ） |

### ファイル構成

### データの形

- タスク: `{ id, title, createdAt, deadline?, dueDate?, tabId?, fromYearly?, deletedAt? }`。`type: 'note'` ならメモ（本文は `title`）、`type: 'yearly'` なら年間（`month`: 1〜12、`day`: 1〜31 か `'early'` / `'mid'` / `'late'`、`insertedYears`）、`tabId` があれば個別メモ、どれでもなければ日付順メモ。`deletedAt` があれば削除済み
- タブ: `{ id, name, createdAt, lastUsedAt, deletedAt? }`。タブを削除すると中のタスクと一緒に削除済みになり、タスクを元に戻すとタブも戻る

### ファイル構成

- `src/main.jsx` — エントリーポイント（`App` を描画）
- `src/App.jsx` — タスク・タブのデータと全操作（追加・書き直し・削除・並べ替え・期限変更・タブの作成/名前変更/削除・元に戻す・7日後の自動削除・年間の項目を日付順メモへ入れる）、日付順/個別/メモ/年間の切り替え
- `src/useSyncedData.js` — タスクとタブの保存先を切り替えるフック（未ログイン: localStorage / ログイン中: Firestore を購読）。ログイン時に端末内のデータをクラウドへ足す。ログイン中は、サーバーの最新のデータが届くまで（`synced`。キャッシュだけのとき・電波がないときは false）書き込まない（古いキャッシュで上書きして、ほかの端末の新しい内容を消さないため）
- `src/usePager.js` — 横スワイプでページを切り替える入れ物用のフック（表示中のページ番号・指定ページへ移動）
- `src/tabs.js` — 個別メモのタブの作成・「使った」記録（`lastUsedAt`）・使った順の並び
- `src/yearly.js` — 年間の判定・日にち（上旬・中旬・下旬）・月の中の並び（`sortYearly`）と、時期が来た項目を日付順メモのタスクにする処理（`insertDueYearly`）
- `src/notes.js` — メモの判定（`type: 'note'`）と、一覧に出す最初の1行
- `src/useSortableItem.js` — 並べ替えできる1行（タスク・メモ共通）用のフック。並べ替えが始まったらスクロールを止める（つまみの上では横スワイプも止める）
- `src/components/ModeSwitch.jsx` — 「日付順｜個別｜メモ｜年間」の切り替え（色は `mode-{id}` クラス）
- `src/components/DateBoard.jsx` — 日付順メモの画面（期限付きの追加フォームと「タスク・★確認・いつか・削除済み」）
- `src/components/MemoBoard.jsx` — 個別メモの画面（追加フォーム・タブ列・タブごとのページ・削除済み）
- `src/components/YearlyBoard.jsx` — 年間の画面（追加フォーム・1月〜12月のタブ・月ごとのページ・削除済み。開くと今月）
- `src/components/YearDayPicker.jsx` — 年間の日にち（1〜31日 / 上旬・中旬・下旬）を1つ選ぶ欄
- `src/components/NoteBoard.jsx` — メモの画面（「メモ・削除済み」の一覧と右下の「＋」。PC は2列）
- `src/components/NoteEditor.jsx` — 画面いっぱいの書く画面。開くと履歴を1つ積み、戻る操作（popstate）で保存して閉じる。`index.html` の `interactive-widget=resizes-content` でキーボードの上までの高さになる
- `src/components/NoteList.jsx` / `NoteItem.jsx` — メモの一覧と1件（最初の1行 / タップでその場に全文を開いて書き直し。つまみと削除だけ）
- `src/components/SortableArea.jsx` — 中の行をつまみのドラッグで並べ替えられる範囲（タスク・メモ共通）
- `src/components/DragHandle.jsx` — 並べ替え用のつまみ「⋮⋮」
- `src/components/GrowingTextarea.jsx` — 中身に合わせて縦に伸びる、改行できる入力欄（タスクの追加欄と書き直しで使う）
- `src/components/TabMenu.jsx` — 表示中のタブを再タップしたときのメニュー（名前を変更・タブを削除）
- `src/deadlines.js` — 期限の選択肢（S / 日付 / W / M / Y / F / ★確認）と、マークの文字・色（曜日・祝日判定）、期限の早い順の並べ替え（`sortByDeadline`）
- `src/firebase.js` — Firebase の初期化と Google ログイン・ログアウト
- `src/firebaseConfig.js` — Firebase の設定値（公開して問題ない値）。空の間は同期機能を出さない
- `firestore.rules` — Firestore のセキュリティルール（本人のデータだけ読み書き可）。変更したら Firebase コンソールにも反映する
- `src/trash.js` — 削除済みの判定（`deletedAt` = 削除日時）と、7日で自動削除するための期限計算
- `src/components/TrashList.jsx` — 削除済みの一覧（4つで共通。元に戻す・完全に削除。個別メモにはタブ名、メモには「メモ」、年間には月と日にちを表示）
- `src/components/SyncBar.jsx` — 同期の状態表示とログイン・ログアウトのボタン
- `src/components/DeadlinePicker.jsx` — 期限を1つ選ぶ欄（追加フォームと期限変更の両方で使う）
- `src/components/TaskList.jsx` — タスク1列分の一覧とドラッグ並べ替え。日付順メモの「タスク」「★確認」「いつか」と、個別メモ・年間の各タブで使う（`simple` のときは期限のマークなし）
- `src/components/TaskItem.jsx` — タスク1件の表示。文字をタップするとその場で書き直せる。マークをタップすると期限を選び直せる（`simple` のときはマークなし）。つまみでドラッグ並べ替え（PC は削除から離した中央寄り、スマホは削除のすぐ左。スマホはつまみを少し長押ししてから動かす）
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
| CSS のクラス名 | kebab-case。状態は別クラスを付け足す | `task-list`、`add-form`、`task dragging` |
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
