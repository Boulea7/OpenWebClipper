# Open Web Clipper

简体中文 · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · [Русский](README.ru.md)

受 [Obsidian Web Clipper](https://github.com/obsidianmd/obsidian-clipper) 启发的浏览器扩展原型。目标是从当前标签页提取正文和元数据，预览 Markdown，再复制或保存为 `.md` 文件。

**当前进度**　源码可供开发，干净检出仍缺构建资源。下方步骤用于定位问题和验收修复。商店发布、云存储和 AI 解释器仍在规划中。

## 从源码构建

准备 Node.js 和 npm，按浏览器选择构建命令。`npm run build` 会依次构建三个目标。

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

构建前先检查 `src/icons/`。Webpack 要复制该目录，但仓库未包含图标。清单和弹窗还分别引用了 `content.css` 和 `popup.css`，现有入口没有导入样式。加载前请核对产物，Safari 一栏仅表示打包目标。

## 验收一次剪藏

1. 产物齐全后，在 `chrome://extensions` 或 `edge://extensions` 开启开发者模式，加载已解压的 `dist/`。Firefox 在 `about:debugging#/runtime/this-firefox` 临时载入 `dist_firefox/manifest.json`。
2. 打开一篇带小标题和粗体的长文，点击扩展图标。核对标题、网址和正文前 500 个字符。若只显示标题和网址，可能是回退信息。后台通过 `sender.tab?.id` 找标签页，弹窗请求缺少该值时会返回 `No active tab`。
3. 点击 **Copy**，再填写 **Note Name** 并点击 **Save**。比较剪贴板和下载文件，两者都应包含预览截断处之后的内容，并保留标题与粗体标记。

## 模板与接口

弹窗直接导出原始 Markdown，切换模板不会改写输出。下面的 TypeScript 示例以 `src/` 为导入起点，展示模板引擎和预期结果。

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

正文提取使用 DOMParser，转换靠正则替换。Defuddle、Turndown 和 GFM 插件尚未接入，复杂排版需要手动检查。[源码 API](src/api/index.ts) 和[消息处理](src/background/index.ts) 已有实现，跨扩展调用仍需验证。仓库未提供 HTTP 服务，构建库所需的 `tsconfig.lib.json` 也缺失。

以下中文设计文档包含规划中的功能。项目在包元数据中声明 [MIT](LICENSE)。

[架构](docs/ARCHITECTURE.md) · [API](docs/API.md) · [模板](docs/TEMPLATE.md) · [参与贡献](CONTRIBUTING.md)
