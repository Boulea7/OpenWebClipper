# Open Web Clipper

[简体中文](README.md) · [繁體中文](README.zh-TW.md) · English · [日本語](README.ja.md) · [Русский](README.ru.md)

A browser extension prototype inspired by [Obsidian Web Clipper](https://github.com/obsidianmd/obsidian-clipper). The goal is to extract article text and metadata from the active tab, preview the Markdown and copy it or save a `.md` file.

**Development status** — A fresh checkout lacks required assets. Use the steps below to diagnose the build and verify fixes. Store releases, cloud storage and the AI interpreter are still planned.

## Build from source

With Node.js and npm installed, pick a browser target. `npm run build` runs all three in sequence.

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

Webpack expects to copy `src/icons/`, which is missing from the repository. The manifests reference `content.css` and the popup needs `popup.css`, but the entry points import no styles. Check the output for these assets before loading it. Safari is a bundle target only.

## Check a clip

1. Once the assets are in place, enable developer mode at `chrome://extensions` or `edge://extensions` and load `dist/` unpacked. For Firefox, temporarily load `dist_firefox/manifest.json` at `about:debugging#/runtime/this-firefox`.
2. Open a long article with a subheading and bold text. Click the extension icon and check the title, URL and first 500 characters of Markdown. The title and URL can appear even when extraction fails. The background script relies on `sender.tab?.id` and returns `No active tab` when the popup request lacks it.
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

Extraction uses DOMParser and conversion uses regular expressions. Defuddle, Turndown and the GFM plugin are not wired in yet. Check complex layouts manually. The [source API](src/api/index.ts) and [message handlers](src/background/index.ts) exist, but calls from other extensions still need verification. There is no HTTP server in this tree and the library build lacks `tsconfig.lib.json`.

The design notes in Simplified Chinese include planned features. Package metadata declares [MIT](LICENSE).

[Architecture](docs/ARCHITECTURE.md) · [API](docs/API.md) · [Templates](docs/TEMPLATE.md) · [Contributing](CONTRIBUTING.md)
