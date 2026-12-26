# Open Web Clipper

[简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [日本語](README.ja.md) · Русский

Прототип браузерного расширения по мотивам [Obsidian Web Clipper](https://github.com/obsidianmd/obsidian-clipper). Задача проекта — извлечь текст и метаданные статьи из активной вкладки, показать фрагмент Markdown и дать возможность скопировать весь текст или сохранить его в файл `.md`.

**Состояние проекта.** Расширения и библиотеку TypeScript можно собрать из исходного кода. Публикация в магазинах расширений, облачное хранилище и ИИ-интерпретатор остаются в планах.

## Сборка из исходного кода

В примере используются Node.js 24 и npm. Для сборки под один браузер выберите команду из таблицы.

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

`npm test` собирает библиотеку и все три расширения, затем проверяет преобразование текста, шаблоны, ресурсы манифестов и выбор вкладки во всплывающем окне. Команда `npm run build` собирает только расширения. Команда `npm run build:lib` записывает библиотеку CommonJS и объявления типов в `build/lib/`. Для Safari создаются ресурсы расширения. Для упаковки и подписи нужен Xcode.

## Проверка сохранения статьи

1. Когда файлы будут готовы, включите режим разработчика на странице `chrome://extensions` или `edge://extensions` и загрузите распакованное расширение из `dist/`. В Firefox откройте `about:debugging#/runtime/this-firefox` и временно загрузите `dist_firefox/manifest.json`.
2. Откройте длинную статью с подзаголовком и жирным шрифтом. Нажмите значок расширения и проверьте заголовок, URL и первые 500 символов Markdown. Заголовок и адрес могут появиться даже при ошибке извлечения.
3. Нажмите **Copy**, укажите имя в поле **Note Name** и нажмите **Save**. Сравните текст в буфере обмена с загруженным файлом. В обоих случаях должны сохраниться продолжение текста за пределами предпросмотра и разметка подзаголовка и жирного шрифта.

## Шаблоны и интеграция

Окно расширения экспортирует Markdown без обработки шаблоном. Выбор другого шаблона не меняет результат. Ниже приведены пример вызова из файла TypeScript в корне `src/` и ожидаемый результат.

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

Для извлечения текста используется DOMParser, для преобразования — регулярные выражения. Defuddle, Turndown и плагин GFM пока не подключены. Проверяйте сложную вёрстку вручную. В репозитории есть [исходный код API](src/api/index.ts) и [обработчики сообщений](src/background/index.ts). Вызовы из других расширений ещё предстоит проверить. HTTP-сервера в репозитории нет.

Документы на упрощённом китайском описывают в том числе запланированные функции. В метаданных пакета указана лицензия [MIT](LICENSE).

[Архитектура](docs/ARCHITECTURE.md) · [API](docs/API.md) · [Шаблоны](docs/TEMPLATE.md) · [Как внести вклад](CONTRIBUTING.md)
