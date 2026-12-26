# Open Web Clipper API 文档

> 消息处理与 TypeScript 接口见 [后台](../src/background/index.ts) 和 [源码 API](../src/api/index.ts)。跨扩展调用仍需验证，npm 发布与 HTTP 服务属于规划内容。 参见[当前进度](../README.md)。

## 接口状态

1. **消息 API** - 浏览器扩展间通信
2. **NPM 包** - Node.js / 前端项目集成
3. **Web API** - HTTP REST 接口仍在规划中

## 消息 API

最轻量的集成方式，跨扩展调用仍待实测。

### 基本用法

```typescript
// 获取 Open Web Clipper 扩展 ID
const CLIPPER_EXTENSION_ID = 'your-extension-id';

// 发送消息
chrome.runtime.sendMessage(
  CLIPPER_EXTENSION_ID,
  {
    action: 'toMarkdown',
    data: { html: '<strong>Hello</strong>' }
  },
  (response) => {
    if (response.success) {
      console.log('Clipped:', response.data);
    } else {
      console.error('Error:', response.error);
    }
  }
);
```

### 支持的 Actions

#### `clip` - 完整裁剪（URL 抓取待实现）

```typescript
{
  action: 'clip',
  data: {
    url: string;          // 要裁剪的 URL
    options?: {
      template?: string;  // 模板内容
      templateId?: string; // 模板 ID
      outputFormat?: 'markdown' | 'html' | 'json';
      variables?: Record<string, unknown>;
    }
  }
}

// 响应
{
  success: boolean;
  data?: {
    content: string;      // 裁剪结果
    filename: string;     // 建议的文件名
    metadata: ExtractedContent;
  };
  error?: string;
}
```

#### `extract` - 提取内容

```typescript
{
  action: 'extract',
  data: {
    html: string;         // HTML 内容
    url: string;          // 原始 URL
  }
}

// 响应
{
  success: boolean;
  data?: ExtractedContent;
  error?: string;
}
```

#### `toMarkdown` - HTML 转 Markdown

```typescript
{
  action: 'toMarkdown',
  data: {
    html: string;         // HTML 内容
  }
}

// 响应
{
  success: boolean;
  data?: string;          // Markdown 内容
  error?: string;
}
```

#### `render` - 渲染模板

```typescript
{
  action: 'render',
  data: {
    template: string;     // 模板字符串
    variables: Record<string, unknown>;
  }
}

// 响应
{
  success: boolean;
  data?: string;          // 渲染结果
  error?: string;
}
```

## 本地 npm 包

在仓库根目录执行 `npm ci --ignore-scripts` 和 `npm pack`，再在调用方项目中用 `npm install <生成的 tgz 文件路径>` 安装。

### Node.js 中的转换与模板

```typescript
import { toMarkdown, render } from 'open-web-clipper';

const content = toMarkdown('<p><strong>Hello</strong></p>');
console.log(render('# {{title}}\n\n{{content}}', { title: 'Notes', content }));
// # Notes\n\n**Hello**
```

### 带 DOMParser 的浏览器环境

`extract` 需要传入 HTML，并依赖当前环境的 `DOMParser`。下例中的 `url` 用于解析相对路径。包本身不下载网页，单独调用 `extract({ url })` 或 `clip(url)` 暂不可用。

```typescript
import { extract, toMarkdown } from 'open-web-clipper';

const page = await extract({
  html: '<html><title>Notes</title><body><article><p>Hello</p></article></body></html>',
  url: 'https://example.org/'
});
console.log(page.title, toMarkdown(page.content));
```

## Web API（规划中）

通过本地 HTTP 服务器提供 REST API。

### 启动服务器

```bash
# 启动 API 服务器 (默认端口 3456)
npx open-web-clipper serve --port 3456
```

### 端点

#### `POST /api/clip`

```bash
curl -X POST http://localhost:3456/api/clip \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com"}'
```

请求体：
```json
{
  "url": "https://example.com",
  "options": {
    "template": "# {{title}}\n\n{{content}}",
    "outputFormat": "markdown"
  }
}
```

响应：
```json
{
  "success": true,
  "data": {
    "content": "# Page Title\n\nPage content...",
    "filename": "Page Title.md",
    "metadata": {
      "title": "Page Title",
      "author": "Author Name",
      "url": "https://example.com"
    }
  }
}
```

#### `POST /api/extract`

```bash
curl -X POST http://localhost:3456/api/extract \
  -H "Content-Type: application/json" \
  -d '{"html": "<html>...</html>", "url": "https://example.com"}'
```

#### `POST /api/toMarkdown`

```bash
curl -X POST http://localhost:3456/api/toMarkdown \
  -H "Content-Type: application/json" \
  -d '{"html": "<h1>Hello</h1>"}'
```

#### `POST /api/render`

```bash
curl -X POST http://localhost:3456/api/render \
  -H "Content-Type: application/json" \
  -d '{"template": "# {{title}}", "variables": {"title": "Hello"}}'
```

## 类型定义

### ExtractedContent

```typescript
interface ExtractedContent {
  title: string;
  author: string;
  date: string;
  description: string;
  content: string;      // HTML
  markdown: string;     // Markdown
  url: string;
  domain: string;
  favicon: string;
  image: string;
  published: string;
  site: string;
  words: number;
  metadata: Record<string, unknown>;
  highlights?: Highlight[];
  selection?: string;
}
```

### ClipOptions

```typescript
interface ClipOptions {
  template?: string;
  templateId?: string;
  outputFormat?: 'markdown' | 'html' | 'json';
  savePath?: string;
  variables?: Record<string, unknown>;
  interpret?: boolean;
}
```

### ClipResult

```typescript
interface ClipResult {
  success: boolean;
  content: string;
  filename: string;
  path?: string;
  error?: string;
  metadata: ExtractedContent;
}
```
