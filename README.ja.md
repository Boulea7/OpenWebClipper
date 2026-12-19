# Open Web Clipper

[简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · 日本語 · [Русский](README.ru.md)

[Obsidian Web Clipper](https://github.com/obsidianmd/obsidian-clipper) に着想を得たブラウザー拡張機能の試作版です。表示中のタブから記事の本文とメタデータを抽出し、Markdown をプレビューしてコピーするか、`.md` ファイルに保存することを目指しています。

**開発状況**　現時点ではビルドに必要なファイルが一部不足しています。以下の手順は原因の切り分けと修正後の動作確認に使えます。ストアでの公開、クラウド保存、AI による解釈機能は計画段階です。

## ソースからビルドする

Node.js と npm を用意し、対象ブラウザーに合わせてコマンドを選びます。`npm run build` は 3 種類を順にビルドします。

```sh
git clone https://github.com/Boulea7/OpenWebClipper.git
cd OpenWebClipper
npm install
npm run build:chrome
```

| [Webpack](webpack.config.js) | npm (watch) | npm (production) | 📁 |
| --- | --- | --- | --- |
| Chrome / Edge | `npm run dev` | `npm run build:chrome` | `dist/` |
| Firefox | `npm run dev:firefox` | `npm run build:firefox` | `dist_firefox/` |
| Safari | `npm run dev:safari` | `npm run build:safari` | `dist_safari/` |

Webpack がコピーする `src/icons/` がリポジトリにありません。また、マニフェストは `content.css`、ポップアップは `popup.css` を参照しますが、各エントリーポイントでスタイルを読み込んでいません。拡張機能を追加する前に出力先を確認してください。Safari の欄はバンドルの生成までを対象としています。

## 記事の保存を確認する

1. ファイルがそろったら、`chrome://extensions` または `edge://extensions` で開発者モードを有効にし、`dist/` を展開済みの拡張機能として読み込みます。Firefox では `about:debugging#/runtime/this-firefox` から `dist_firefox/manifest.json` を一時的に読み込みます。
2. 小見出しと太字がある長い記事を開き、拡張機能のアイコンをクリックします。タイトル、URL、Markdown の先頭 500 文字を確認します。抽出に失敗してもタイトルと URL は表示されることがあります。ポップアップからの要求に `sender.tab?.id` がないと、バックグラウンド処理は `No active tab` を返します。
3. **Copy** を押し、**Note Name** に名前を入力して **Save** を押します。クリップボードと保存ファイルを比較し、どちらにもプレビューの続きと見出し、太字の記号が含まれているか確認します。

## テンプレートと外部連携

ポップアップは変換後の Markdown をそのまま出力するため、テンプレートを切り替えても内容は変わりません。以下は `src/` 直下からテンプレートエンジンを呼び出す TypeScript の例と期待される出力です。

```ts
import { TemplateEngine } from './core/template'

const engine = new TemplateEngine()
engine.render('# {{title|upper}}\n\n{{content}}', {
  title: 'Notes',
  content: '**Hello**'
})
```

```markdown
# NOTES

**Hello**
```

本文の抽出には DOMParser、変換には正規表現を使います。Defuddle、Turndown、GFM プラグインは未導入のため、複雑なレイアウトは目視で確認してください。[API の実装](src/api/index.ts)と[メッセージ処理](src/background/index.ts)はありますが、他の拡張機能からの呼び出しは未検証です。HTTP サーバーとライブラリのビルドに必要な `tsconfig.lib.json` は含まれていません。

以下の設計資料（簡体字中国語）には計画段階の機能も含まれます。パッケージ情報に記載されたライセンスは [MIT](LICENSE) です。

[アーキテクチャ](docs/ARCHITECTURE.md) · [API](docs/API.md) · [テンプレート](docs/TEMPLATE.md) · [開発への参加](CONTRIBUTING.md)
