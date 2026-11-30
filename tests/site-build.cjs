'use strict';

const assert = require('node:assert/strict');
const {spawn} = require('node:child_process');
const fs = require('node:fs/promises');
const net = require('node:net');
const {createRequire} = require('node:module');
const path = require('node:path');
const {after, before, test} = require('node:test');

// Reuse the HTML parser required by our declared html-loader dependency.
const {parse} = createRequire(require.resolve('html-loader/package.json'))('parse5');
function elements(html) {
  const result = [];
  function walk(node) {
    if (node.tagName) result.push(node);
    for (const child of node.childNodes || []) walk(child);
  }
  walk(parse(html));
  return result;
}
function attribute(node, name) {
  return node.attrs.find(item => item.name === name)?.value;
}

const build = path.resolve('build');
let server;
let origin;
let serverOutput = '';

before(async () => {
  const reservation = net.createServer();
  await new Promise((resolve, reject) => {
    reservation.once('error', reject);
    reservation.listen(0, '127.0.0.1', resolve);
  });
  const port = reservation.address().port;
  await new Promise(resolve => reservation.close(resolve));
  origin = `http://127.0.0.1:${port}`;
  const core = path.dirname(require.resolve('@docusaurus/core/package.json'));
  server = spawn(process.execPath, [
    path.join(core, 'bin/docusaurus.mjs'), 'serve',
    '--host', '127.0.0.1', '--port', String(port), '--no-open',
  ], {env: {...process.env, CI: 'true', NODE_ENV: 'production'}, stdio: ['ignore', 'pipe', 'pipe']});
  for (const stream of [server.stdout, server.stderr]) {
    stream.on('data', chunk => {serverOutput = (serverOutput + chunk).slice(-20000);});
  }
  server.on('error', error => {serverOutput += String(error);});
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    assert.equal(server.exitCode, null, serverOutput);
    try {
      const response = await fetch(origin, {signal: AbortSignal.timeout(1000)});
      if (response.ok) return;
    } catch {}
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error(`Static preview did not become ready: ${serverOutput}`);
});

after(async () => {
  if (!server || server.exitCode !== null) return;
  const exited = new Promise(resolve => server.once('exit', resolve));
  server.kill('SIGTERM');
  const timer = setTimeout(() => server.kill('SIGKILL'), 5000);
  try {await exited;} finally {clearTimeout(timer);}
});

for (const protocol of ['meshcore', 'meshtastic']) {
  test(`${protocol} jump links resolve to unique heading targets`, async () => {
    const response = await fetch(`${origin}/${protocol}`);
    assert.equal(response.status, 200);
    const nodes = elements(await response.text());
    for (const id of ['map-section', 'contact']) {
      const targets = nodes.filter(node => attribute(node, 'id') === id);
      assert.equal(targets.length, 1, `${id} must be unique`);
      assert.equal(targets[0].tagName, 'h2', `${id} must target a registered heading`);
      assert.ok(nodes.some(node => node.tagName === 'a' &&
        [`#${id}`, `/${protocol}#${id}`].includes(attribute(node, 'href'))), `${id} must retain its jump link`);
    }
  });
}

test('test-page iframe serves its standalone content for both parent URL forms', async () => {
  for (const route of ['/test_page', '/test_page/']) {
    const response = await fetch(origin + route);
    assert.equal(response.status, 200);
    const parent = await response.text();
    const iframe = elements(parent).find(node => node.tagName === 'iframe');
    assert.ok(iframe, 'test page must contain its iframe');
    const child = await fetch(new URL(attribute(iframe, 'src'), response.url));
    assert.equal(child.status, 200);
    const content = await child.text();
    assert.ok(content !== parent, 'iframe URL must not resolve back to its parent');
    assert.match(content, /<h1>Test Page 3<\/h1>/);
    assert.doesNotMatch(content, /<iframe\b/, 'standalone fixture must not recursively embed the route');
    assert.ok(attribute(iframe, 'title'), 'iframe needs an accessible title');
  }
});

test('production CSS contains fluid mobile hero typography', async () => {
  const homepage = elements(await (await fetch(origin)).text());
  assert.ok(homepage.some(node => node.tagName === 'section' &&
    (attribute(node, 'class') || '').split(/\s+/).includes('intro')),
    'the responsive intro rule must target the actual homepage markup');
  const styles = [];
  for (const name of await fs.readdir(path.join(build, 'assets/css'))) {
    if (name.endsWith('.css')) styles.push(await fs.readFile(path.join(build, 'assets/css', name), 'utf8'));
  }
  assert.ok(styles.length > 0);
  assert.ok(/font-size:\s*clamp\(1\.75rem,\s*8\.5vw,\s*2\.1rem\)/.test(styles.join('\n')),
    'mobile type must scale down at narrow widths rather than splitting normal words');
  assert.ok(/\.intro\{[^}]*padding:3rem 0(?:;|\})/.test(styles.join('\n')),
    'mobile intro must not add a second set of side gutters around its container');
});

test('Meshtastic table groups rows explicitly for stable React hydration', async () => {
  const source = await fs.readFile('src/pages/meshtastic.js', 'utf8');
  const ast = require('@swc/core').parseSync(source, {syntax: 'ecmascript', jsx: true});
  const tables = [];
  const tag = node => node?.type === 'JSXElement' ? node.opening.name.value : undefined;
  function walk(node) {
    if (!node || typeof node !== 'object') return;
    if (tag(node) === 'table') tables.push(node);
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) value.forEach(walk);
      else if (value && typeof value === 'object') walk(value);
    }
  }
  walk(ast);
  assert.ok(tables.length > 0, 'radio settings must retain their table');
  for (const table of tables) {
    assert.equal(table.children.filter(child => tag(child) === 'tr').length, 0,
      'direct table rows hydrate differently after browser HTML parsing; use tbody');
  }
});

for (const route of ['/meshtastic', '/docs/boston-mesh-services', '/docs/Meshtastic/meshtastic-mqtt']) {
  test(`retired Meshtastic services are clearly marked on ${route}`, async () => {
    const response = await fetch(origin + route);
    assert.equal(response.status, 200, 'existing service URLs must remain usable');
    const html = await response.text();
    const nodes = elements(html);
    function textOf(node) {
      if (node.nodeName === '#text') return node.value;
      return (node.childNodes || []).map(textOf).join(' ');
    }
    const text = textOf(nodes.find(node => node.tagName === 'main')).replace(/\s+/g, ' ');
    assert.ok(!/:::info/.test(text), 'retirement notices must not expose unrendered directive markers');
    const notice = nodes.find(node => (node.tagName === 'blockquote' ||
      (attribute(node, 'class') || '').split(/\s+/).includes('alert')) &&
      /decommissioned/i.test(textOf(node)));
    assert.ok(notice, 'retirement text must render inside its notice container');
    const request = nodes.find(node => node.tagName === 'p' &&
      /If you'd like to see the Meshtastic MQTT service or Malla map return/.test(textOf(node)));
    assert.ok(request, 'the retirement notice must invite requests to bring either service back');
    let parent = request;
    while (parent && parent !== notice) parent = parent.parentNode;
    assert.ok(parent === notice, 'the request invitation must be part of the retirement notice');
    for (const href of ['https://discord.gg/MUVASVEEES', 'https://github.com/bostonmesh/bostonmesh/issues']) {
      assert.ok(request.childNodes.some(node => node.tagName === 'a' && attribute(node, 'href') === href),
        `the invitation must link directly to ${href}`);
    }
    assert.ok(/decommissioned/i.test(text) && /several months/i.test(text) && /MeshCore/.test(text),
      'the retirement notice must explain the MeshCore migration and months of inactivity');
    assert.ok(!html.includes('mqttmt01.bostonme.sh') && !html.includes('malla.bostonme.sh'),
      'retired endpoints must not remain in rendered pages');
    assert.ok(!/MQTT > (?:Username|Password)|Recommended Node Settings|Use this broker:/i.test(text),
      'obsolete connection instructions and credential fields must be removed');
    if (route === '/meshtastic') {
      assert.equal(nodes.filter(node => node.tagName === 'iframe').length, 0,
        'the retired Malla map must not remain embedded');
      const statusLink = nodes.find(node => node.tagName === 'a' && attribute(node, 'href') === '#map-section');
      assert.equal(textOf(statusLink).trim(), 'Service Status');
      assert.ok(/Meshtastic Radio Settings/.test(text), 'general radio documentation must remain');
    }
    if (route === '/docs/boston-mesh-services') {
      assert.ok(html.includes('mqttmc01.bostonme.sh'), 'active MeshCore MQTT must remain');
      assert.ok(html.includes('https://nodescope.app/'), 'NodeScope must remain listed');
    }
  });
}
