# 東京スポット 時空間検索マップ

地図＋一覧で東京の観光・グルメスポットを検索できるWebアプリです。

## ファイル構成

```
tokyo-spots-app/
├── server.js          ← Expressサーバー（エントリーポイント）
├── package.json
├── .env.example       ← 環境変数テンプレート
├── db/
│   └── pool.js        ← PostgreSQL接続プール
├── routes/
│   └── spots.js       ← API ルート定義
└── public/
    └── index.html     ← フロントエンド（地図＋一覧）
```

## セットアップ手順

### 1. PostgreSQLにDBとテーブルを作成

```bash
# DBを作成
createdb tokyo_spots

# SQLファイルを流し込む（tokyo_spots.sql は別途用意）
psql -U postgres -d tokyo_spots -f tokyo_spots.sql
```

### 2. 環境変数を設定

```bash
cp .env.example .env
# .env を編集して DB_PASSWORD などを設定
```

### 3. 依存パッケージをインストール

```bash
npm install
```

### 4. サーバーを起動

```bash
# 通常起動
npm start

# 開発モード（ファイル変更で自動再起動）
npm run dev
```

### 5. ブラウザで確認

```
http://localhost:3000
```

## API 仕様

| エンドポイント | 説明 |
|---|---|
| `GET /api/spots` | スポット一覧（フィルター付き） |
| `GET /api/spots/:id` | スポット詳細＋口コミ |
| `GET /api/spots/meta/filters` | フィルター選択肢一覧 |

### クエリパラメータ（`GET /api/spots`）

| パラメータ | 説明 | 例 |
|---|---|---|
| `category` | カテゴリ絞り込み | `gourmet` |
| `area` | エリア絞り込み | `浅草` |
| `price` | 価格帯絞り込み | `無料` |
| `lat`, `lon` | 基準座標（現在地検索） | `35.6812,139.7671` |
| `radius` | 検索半径 km（デフォルト: 5） | `3` |

## 主な機能

- 🗺️ **Leaflet.js地図**：OpenStreetMap使用（無料・登録不要）
- 📍 **現在地検索**：ブラウザの位置情報APIで近くのスポットを距離順表示
- 🔍 **複合フィルター**：カテゴリ・エリア・価格帯・半径で絞り込み
- ⭐ **口コミ評価**：平均評価を一覧・マップに表示
- 📱 **レスポンシブ**：スマートフォンにも対応
