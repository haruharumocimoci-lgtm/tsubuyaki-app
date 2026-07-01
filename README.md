# つぶやき

X(Twitter)風のシンプルなつぶやき投稿アプリ。Vite + React + TypeScript製、バックエンドはSupabase(認証・DB)。

## 機能

- メール/パスワードでのサインアップ・ログイン
- つぶやき(140文字まで)の投稿
- 全員のつぶやきを新着順に表示するタイムライン

## ローカル開発

```bash
npm install
cp .env.example .env.local  # SupabaseのURLとanon/publishable keyを設定
npm run dev
```

`.env.local` はGitにコミットされません(`.gitignore`で除外済み)。

## Supabaseのセットアップ

`supabase/schema.sql` に `posts` テーブルとRLSポリシーの定義があります。Supabaseダッシュボードの SQL Editor で実行するか、Supabase CLI/MCPで適用してください。

## GitHub Pagesへのデプロイ

`main` ブランチにpushすると `.github/workflows/deploy.yml` が自動でビルド・デプロイします。

事前準備:

1. リポジトリの Settings > Pages で Source を「GitHub Actions」に設定
2. リポジトリの Settings > Secrets and variables > Actions で以下を登録
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

Supabaseのanon/publishable keyはクライアントに公開される前提のキーですが、リポジトリに直接コミットせずGitHub Secrets経由でビルド時に注入することで、キーの変更・ローテーションをコード変更なしで行えます。
