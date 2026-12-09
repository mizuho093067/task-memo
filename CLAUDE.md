# CLAUDE.md

このファイルは、このリポジトリで作業する Claude Code への指示をまとめたものです。

## プロジェクト概要

- プロジェクト名: task-memo
- 概要: タスクを追加・完了切り替え・削除できるタスクボードアプリ

## 技術スタック

- React 19 + Vite（JavaScript / JSX）
- Lint: oxlint
- 主なファイル: `src/App.jsx`（画面とロジック）、`src/App.css`（スタイル）

## 開発コマンド

- `npm install` — 依存パッケージのインストール
- `npm run dev` — 開発サーバー起動（http://localhost:5173）
- `npm run build` — 本番ビルド（`dist/` に出力）
- `npm run lint` — Lint 実行

## デプロイ

- `main` へのプッシュで GitHub Actions（`.github/workflows/deploy.yml`）が GitHub Pages に自動デプロイする
- 公開URL: https://mizuho093067.github.io/task-memo/
- `vite.config.js` の `base: '/task-memo/'` はリポジトリ名に合わせた設定なので変更しない（開発サーバーも http://localhost:5173/task-memo/ になる）

## コーディング規約

- 既存コードのスタイル・命名規則に合わせる
- 変更は目的に沿った最小限の範囲にとどめる
- 不要になったコードやファイルは残さない

## Git運用ルール

- **コードを変更するたびに、必ずコミットして GitHub にプッシュすること。**
  - 1つのまとまった変更が終わるごとに `git add` → `git commit` → `git push` を行う
  - 変更を溜め込まず、こまめにプッシュする
- コミットメッセージは日本語で、変更内容が分かるように簡潔に書く
  - 例: `タスク一覧の表示を追加`、`メモ保存時のバグを修正`
- 1コミットには1つの目的の変更だけを含める
- `.env` や認証情報など、秘密情報を含むファイルはコミットしない（`.gitignore` に追加する）
- プッシュに失敗した場合は、原因（コンフリクト・認証エラーなど）を確認してユーザーに報告する。`--force` でのプッシュは行わない
