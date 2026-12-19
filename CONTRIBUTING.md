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

Run `npm install` and the target build, for example `npm run build:firefox`. Check [Webpack output](webpack.config.js) against the [Chrome](src/manifest.chrome.json), [Firefox](src/manifest.firefox.json) or [Safari](src/manifest.safari.json) manifest. Webpack cleans the target directory on build. Keep test fixtures outside it.

If missing assets block loading, record the first error and which checks remain untested. The current [package scripts](package.json) reference Jest without a declared Jest dependency and a library build without its TypeScript configuration. Neither script provides a ready-made verification path in a fresh checkout.

For a pull request, include the affected target, reproduction steps, expected and actual output, and commands run. A small synthetic HTML example and the resulting Markdown are especially useful for conversion changes. Describe any changes to host access, external messages or download permissions. Keep design notes and working examples clearly distinguished.
