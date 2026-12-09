# タスクボード

React（Vite）で作成したシンプルなタスク管理アプリです。

## 機能

- テキスト入力でタスクを追加
- 追加時に期限を選択（すぐに=S、日付指定=その日付（例: 12/15）、1週間以内=W、1ヵ月以内=M、年内=Y、いつか=F）。各タスクにマークを表示
- チェックボックスで完了・未完了を切り替え
- タスクの削除
- 完了済みタスクはグレー（取り消し線）で表示
- タスクはローカルストレージに保存（リロードしても消えない）

## 使い方

```bash
npm install
npm run dev
```

表示された URL（通常は http://localhost:5173 ）をブラウザで開きます。

※ タスクはブラウザのローカルストレージに保存されるため、ページを再読み込みしても残ります。

## 公開（GitHub Pages）

`main` ブランチにプッシュすると、GitHub Actions（`.github/workflows/deploy.yml`）が自動でビルドして GitHub Pages に公開します。

- 公開URL: https://mizuho093067.github.io/task-memo/
- 初回のみ、リポジトリの Settings → Pages → Source を「GitHub Actions」に設定しておく必要があります
