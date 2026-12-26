const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');
const { toMarkdown, render, isMessage } = require('..');

test('library converts headings, emphasis, entities and links', () => {
  const html = '<h2>Notes</h2><p><strong>Hello</strong> &amp; <a href="https://example.org/">link</a></p>';
  assert.equal(toMarkdown(html), '## Notes\n\n**Hello** & [link](https://example.org/)');
});

test('library renders filters and missing fields', () => {
  const clip = { title: 'Notes', content: '**Hello**' };
  assert.equal(render('# {{title|upper}}\n\n{{content}}', clip), '# NOTES\n\n**Hello**');
  assert.equal(render('By {{metadata.author}}', clip), 'By ');
});

test('message handlers require the fields they consume', () => {
  for (const [action, data] of Object.entries({
    clip: { url: 'https://example.org/' },
    extract: { html: '<p>Text</p>', url: 'https://example.org/' },
    toMarkdown: { html: '<b>Text</b>' },
    render: { template: '{{title}}', variables: {} },
    clipSelection: { text: 'Text' },
    highlight: { color: 'yellow' },
  })) {
    assert.equal(isMessage({ action, data }), true);
    assert.equal(isMessage({ action }), false);
    assert.equal(isMessage({ action, data: [] }), false);
  }
  assert.equal(isMessage({ action: 'highlight', data: { color: 1 } }), false);
  assert.equal(isMessage({ action: 'unknown' }), false);
});

for (const [browser, dir] of Object.entries({ chrome: 'dist', firefox: 'dist_firefox', safari: 'dist_safari' })) {
  test(`${browser} bundle includes the manifest, scripts, styles, locales and icons`, () => {
    const asset = name => readFileSync(join(__dirname, '..', dir, name));
    const manifest = JSON.parse(asset('manifest.json'));
    assert.deepEqual(manifest, require(`../src/manifest.${browser}.json`));
    assert.equal(manifest.permissions.includes('downloads'), browser !== 'safari');
    const action = manifest.action ?? manifest.browser_action;
    const popup = asset(action.default_popup).toString();
    assert.match(popup, /href=["']?popup\.css\b/);
    assert.match(popup, /src=["']?popup\.js\b/);
    assert.match(asset('popup.css').toString(), /\.popup-container/);
    assert.ok(asset('popup.js').length);
    assert.ok(JSON.parse(asset(`_locales/${manifest.default_locale}/messages.json`)).extension_name.message);
    const background = manifest.background;
    const scripts = background.scripts ?? [background.service_worker];
    for (const name of scripts) assert.ok(asset(name).length);
    assert.ok(manifest.content_scripts.length);
    for (const entry of manifest.content_scripts) {
      assert.ok(entry.js.includes('content.js'));
      assert.ok(entry.css.includes('content.css'));
      for (const name of entry.js) assert.ok(asset(name).length);
      for (const name of entry.css) assert.match(asset(name).toString(), /\.owc-highlight/);
    }
    for (const icons of [manifest.icons, action.default_icon]) {
      for (const [size, name] of Object.entries(icons)) {
        const png = asset(name);
        assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
        assert.equal(png.readUInt32BE(16), Number(size));
        assert.equal(png.readUInt32BE(20), Number(size));
      }
    }
  });
}

test('only the extension popup can fall back to the active tab', async () => {
  let onMessage;
  let queries = 0;
  const event = { addListener() {} };
  const runtime = {
    id: 'test', getURL: name => `chrome-extension://test/${name}`,
    onMessage: { addListener(fn) { onMessage = fn; } },
    onMessageExternal: event, onInstalled: event,
  };
  const browser = {
    runtime, contextMenus: { onClicked: event }, commands: { onCommand: event },
    tabs: {
      async query({ active, currentWindow }) {
        assert.ok(active && currentWindow);
        return ++queries === 1 ? [{ id: 7 }] : [];
      },
      async sendMessage(tabId, message) {
        assert.equal(message.action, 'getPageContent');
        return { title: `Tab ${tabId}` };
      },
    },
  };
  runInNewContext(readFileSync(join(__dirname, '../dist/background.js'), 'utf8'), { browser, chrome: browser });
  const popup = { id: runtime.id, url: runtime.getURL('popup.html') };
  const get = sender => onMessage({ action: 'getContent' }, sender);
  assert.equal((await onMessage(null, popup)).success, false);
  assert.equal((await get({ ...popup, id: 'other' })).error, 'No active tab');
  assert.equal((await get({ id: runtime.id })).error, 'No active tab');
  assert.equal((await get({ tab: { id: 3 } })).data.title, 'Tab 3');
  assert.equal(queries, 0);
  assert.equal((await get(popup)).data.title, 'Tab 7');
  assert.equal((await get(popup)).error, 'No active tab');
});
