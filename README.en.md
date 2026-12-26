# Open Web Clipper

[简体中文](README.md) · [繁體中文](README.zh-TW.md) · English · [日本語](README.ja.md) · [Русский](README.ru.md)

A browser extension prototype inspired by [Obsidian Web Clipper](https://github.com/obsidianmd/obsidian-clipper). The goal is to extract article text and metadata from the active tab, preview the Markdown and copy it or save a `.md` file.

**Development status** — You can build the extensions and TypeScript library from source. Store releases, cloud storage and the AI interpreter are still planned.

## Build from source

These commands use Node.js 24 and npm. To build for just one browser, use the table below.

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

`npm test` builds the library and all three extensions, then checks conversion, templates, manifest assets and popup tab selection. Use `npm run build` for the extensions alone or `npm run build:lib` for the CommonJS library and declarations in `build/lib/`. The Safari output contains web extension resources. Packaging and signing still require Xcode.

## Check a clip

1. Once the assets are in place, enable developer mode at `chrome://extensions` or `edge://extensions` and load `dist/` unpacked. For Firefox, temporarily load `dist_firefox/manifest.json` at `about:debugging#/runtime/this-firefox`.
2. Open a long article with a subheading and bold text. Click the extension icon and check the title, URL and first 500 characters of Markdown. The title and URL can appear even when extraction fails.
3. Click **Copy**, enter a **Note Name** and click **Save**. Compare the clipboard with the downloaded file. Both should include text beyond the preview and preserve the heading and bold markers.

## Templates and integration

The popup exports raw Markdown. Changing the template selection does not alter the output. This TypeScript example assumes a file directly under `src/` and shows the expected result.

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

Extraction uses DOMParser and conversion uses regular expressions. Defuddle, Turndown and the GFM plugin are not wired in yet. Check complex layouts manually. The [source API](src/api/index.ts) and [message handlers](src/background/index.ts) exist, but calls from other extensions still need verification. This repository does not include an HTTP server.

The design notes in Simplified Chinese include planned features. Package metadata declares [MIT](LICENSE).

[Architecture](docs/ARCHITECTURE.md) · [API](docs/API.md) · [Templates](docs/TEMPLATE.md) · [Contributing](CONTRIBUTING.md)
