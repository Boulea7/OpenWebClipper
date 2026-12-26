# Open Web Clipper

[简体中文](README.md) · 繁體中文 · [English](README.en.md) · [日本語](README.ja.md) · [Русский](README.ru.md)

這個瀏覽器擴充功能的原型受到 [Obsidian Web Clipper](https://github.com/obsidianmd/obsidian-clipper) 啟發。目標是從目前分頁擷取內文和中繼資料，預覽 Markdown，再複製或另存為 `.md` 檔案。

**開發進度**　可從原始碼建置擴充功能與 TypeScript 程式庫。上架、雲端儲存與 AI 解譯器仍在規劃中。

## 從原始碼建置

以下範例使用 Node.js 24 和 npm。若只需要特定瀏覽器版本，請用表中的個別指令。

```sh
git clone https://github.com/Boulea7/OpenWebClipper.git
cd OpenWebClipper
npm ci --ignore-scripts
npm test
```

| [Webpack](webpack.config.js) | npm (watch) | npm (production) | 📁 |
| --- | --- | --- | --- |
| Chrome / Edge | `npm run dev` | `npm run build:chrome` | `dist/` |
| Firefox | `npm run dev:firefox` | `npm run build:firefox` | `dist_firefox/` |
| Safari | `npm run dev:safari` | `npm run build:safari` | `dist_safari/` |

`npm test` 建置程式庫和三套擴充功能，檢查轉換、範本、清單資源與彈出視窗取得分頁內容的流程。`npm run build` 只建置擴充功能，`npm run build:lib` 將 CommonJS 程式庫和型別宣告輸出到 `build/lib/`。Safari 產物僅包含擴充功能資源，仍需使用 Xcode 封裝與簽署。

## 測試網頁剪藏

1. 備妥檔案後，在 `chrome://extensions` 或 `edge://extensions` 開啟開發人員模式，載入解壓縮的 `dist/`。Firefox 可在 `about:debugging#/runtime/this-firefox` 暫時載入 `dist_firefox/manifest.json`。
2. 開啟一篇有小標題和粗體的長文，點選擴充功能圖示。核對標題、網址和內文前 500 個字元。擷取失敗時仍可能顯示標題和網址。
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

擷取器使用 DOMParser，轉換器使用正規表示式。Defuddle、Turndown 與 GFM 外掛尚未整合，請手動檢查複雜排版。[原始碼 API](src/api/index.ts) 和[訊息處理](src/background/index.ts) 已有實作，跨擴充功能呼叫仍待驗證。目前沒有 HTTP 服務。

以下簡體中文設計文件包含規劃中的功能。套件資訊標示授權條款為 [MIT](LICENSE)。

[架構](docs/ARCHITECTURE.md) · [API](docs/API.md) · [範本](docs/TEMPLATE.md) · [參與貢獻](CONTRIBUTING.md)
