# Contributing to Open Web Clipper

Start with the [build and clipping checks](README.en.md) or [中文说明](README.md). The browser targets share TypeScript code and use separate manifests.

## Trace a clip

| Area | Where to look | What to verify |
| --- | --- | --- |
| Active tab | [Popup](src/popup/index.ts) → [background](src/background/index.ts) → [content script](src/content/index.ts) | Follow `getContent` and `getPageContent`. Check the missing-tab case as well as a successful response. |
| Page conversion | [Extractor](src/core/extractor/index.ts) → [converter](src/core/converter/index.ts) | Use a small HTML sample with a heading, a link and bold text. Compare metadata separately from Markdown. |
| Templates | [Engine](src/core/template/index.ts), [variables](src/core/template/variables.ts), [filters](src/core/template/filters.ts) | Compare the README example with the returned string. Check how missing variables affect the result. |
| Integration | [API](src/api/index.ts), [types](src/types/index.ts) | Check the response shape at the caller. Distinguish browser DOM requirements from library use. |

## Check a change

With Node.js 24, run `npm ci --ignore-scripts` and `npm test`. The tests load the CommonJS library from `build/lib/`, check Markdown and templates, and inspect all three production bundles. They also exercise popup tab selection with a simulated browser. Try a real page using the README steps before changing browser integration.

Use `npm run build:firefox` for a single target or `npm run build:lib` for the library and type declarations. Webpack cleans each browser output directory on build. Keep fixtures outside those directories. The icon source is [src/icon.svg](src/icon.svg). If it changes, export PNGs at 16, 32, 48 and 128 pixels into [src/icons/](src/icons/).

For a pull request, include the affected target, reproduction steps, expected and actual output, and commands run. A small synthetic HTML example and the resulting Markdown are especially useful for conversion changes. Describe any changes to host access, external messages or download permissions. Keep design notes and working examples clearly distinguished.
