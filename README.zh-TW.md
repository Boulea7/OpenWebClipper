# Open Web Clipper

[简体中文](README.md) · 繁體中文 · [English](README.en.md) · [日本語](README.ja.md) · [Русский](README.ru.md)

這個瀏覽器擴充功能的原型受到 [Obsidian Web Clipper](https://github.com/obsidianmd/obsidian-clipper) 啟發。目標是從目前分頁擷取內文和中繼資料，預覽 Markdown，再複製或另存為 `.md` 檔案。

**開發進度**　目前的原始碼仍缺少建置資源。以下步驟可協助排查問題及驗收修正。上架、雲端儲存與 AI 解譯器仍在規劃中。

## 從原始碼建置

準備好 Node.js 和 npm，依瀏覽器選擇指令。`npm run build` 會依序建置三個版本。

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

Webpack 需要複製 `src/icons/`，但版本庫缺少這個目錄。擴充功能清單和彈出視窗分別引用 `content.css` 與 `popup.css`，目前的進入點沒有匯入樣式。載入前請確認輸出檔案齊全。Safari 欄位只表示打包目標。

## 測試網頁剪藏

1. 備妥檔案後，在 `chrome://extensions` 或 `edge://extensions` 開啟開發人員模式，載入解壓縮的 `dist/`。Firefox 可在 `about:debugging#/runtime/this-firefox` 暫時載入 `dist_firefox/manifest.json`。
2. 開啟一篇有小標題和粗體的長文，點選擴充功能圖示。核對標題、網址和內文前 500 個字元。擷取失敗時仍可能顯示標題和網址。背景程式依賴 `sender.tab?.id`，彈出視窗的請求若缺少這個值，就會收到 `No active tab`。
3. 點選 **Copy**，再填寫 **Note Name** 並按 **Save**。比對剪貼簿和下載檔案，兩者應包含預覽截斷處之後的內容，並保留標題與粗體標記。

## 範本與介面

彈出視窗直接匯出原始 Markdown，切換範本不會改寫內容。以下 TypeScript 範例從 `src/` 目錄匯入範本引擎，並列出預期結果。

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

擷取器使用 DOMParser，轉換器使用正規表示式。Defuddle、Turndown 與 GFM 外掛尚未整合，請手動檢查複雜排版。[原始碼 API](src/api/index.ts) 和[訊息處理](src/background/index.ts) 已有實作，跨擴充功能呼叫仍待驗證。目前沒有 HTTP 服務，程式庫建置也缺少 `tsconfig.lib.json`。

以下簡體中文設計文件包含規劃中的功能。套件資訊標示授權條款為 [MIT](LICENSE)。

[架構](docs/ARCHITECTURE.md) · [API](docs/API.md) · [範本](docs/TEMPLATE.md) · [參與貢獻](CONTRIBUTING.md)
