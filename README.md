# JurassicAudio Store

JurassicAudio のストアサイト（GitHub Pages）。

| ページ | 内容 |
|---|---|
| `index.html` | ストアのトップ。プロダクト一覧は `catalog.json` から自動で表示 |
| `hozone.html` | Hozone の製品ページ（購入・ダウンロード・使い方） |
| `connect.html` | JurassicAudio Connect（インストール／認証アプリ）のダウンロード |
| `support.html` | よくある質問・お問い合わせ |
| `legal.html` | 特定商取引法に基づく表記・プライバシーポリシー・利用規約 |

## catalog.json — プロダクトの一覧（サイトと Connect の両方が読む）

新しいプロダクトを出すときは `products` に1つ追加するだけで、ストアの一覧と Connect アプリの両方に出ます。

| 項目 | 意味 |
|---|---|
| `id` | 製品コード（ライセンスファイル名にもなる。後から変えない） |
| `type` | `plugin` / `app` / `sound` / `midi`（ストアの絞り込み） |
| `price` / `salePrice` | 価格（円）。`salePrice` に値を入れるとセール表示になり、ストア上部にお知らせが出る（0 で通常価格） |
| `available` | `false` の間はダウンロードボタンが「準備中」、購入ボタンが「近日発売」になる（URL に `?preview` を付けると公開前でも押せる。例 `hozone.html?preview`）。インストーラーを Releases に置いたら `true` にする（Connect は `connect.available`） |
| `saleLabel` | セールの説明（例「発売記念セール（12/31まで）」） |
| `payhip` | Payhip の商品コード（`https://payhip.com/b/XXXX` の XXXX）。空なら「近日発売」 |
| `licensed` / `maxDevices` | ライセンスキーが必要か / 1キーで認証できる台数 |
| `downloads` | OSごとのインストーラーのURL（Releases） |
| `detect` | インストール済みか調べる場所（`{VST3}` `{AU}` `{APPS}`） |

**セールのしかた**：Payhip で商品の価格を下げる（または全員に自動で効く割引を作る）→ `catalog.json` の `salePrice` を同じ値にする。サイトの表示と実際の請求額は Payhip 側が正なので、必ず両方そろえてください。

## 公開
Settings → Pages で公開。インストーラーは Releases に置きます（`midi` リポジトリで `v*` タグを打つと自動で公開、要 `JA_SITE_TOKEN`）。
