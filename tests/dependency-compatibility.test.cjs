'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const {createRequire} = require('node:module');
const os = require('node:os');
const path = require('node:path');
const {test} = require('node:test');

// Resolve from the actual consumers so these checks cover scoped overrides,
// including nested installs, rather than whichever version happens to hoist.
const coreRequire = createRequire(require.resolve('@docusaurus/core/package.json'));
const bundlerRequire = createRequire(coreRequire.resolve('@docusaurus/bundler/package.json'));
const cssRequire = createRequire(bundlerRequire.resolve('css-minimizer-webpack-plugin/package.json'));
const devServerRequire = createRequire(coreRequire.resolve('webpack-dev-server/package.json'));
const sockjsRequire = createRequire(devServerRequire.resolve('sockjs/package.json'));

test('Docusaurus worker pool ignores inherited worker filenames', {timeout: 15000}, async () => {
  const {default: Tinypool} = await import(coreRequire.resolve('tinypool'));
  const pool = new Tinypool({
    filename: path.join(__dirname, 'fixtures/double-worker.mjs'),
    minThreads: 1,
    maxThreads: 2,
  });
  try {
    const options = Object.create({
      filename: path.join(__dirname, 'fixtures/unexpected-worker.mjs'),
    });
    assert.equal(await pool.run(21, options), 42);
  } finally {
    await pool.destroy();
  }
});

test('Docusaurus-shaped pool supports CJS workers and worker data', {timeout: 15000}, async () => {
  const {default: Tinypool} = await import(coreRequire.resolve('tinypool'));
  const pool = new Tinypool({
    filename: path.join(__dirname, 'fixtures/pool-worker.cjs'),
    minThreads: 2,
    maxThreads: 2,
    concurrentTasksPerWorker: 1,
    runtime: 'worker_threads',
    isolateWorkers: false,
    workerData: {params: {fixture: true}},
    maxMemoryLimitBeforeRecycle: 1000000000,
    resourceLimits: {},
  });
  try {
    const results = await Promise.all([1, 2, 3, 4, 5].map(value => pool.run(value)));
    assert.deepEqual(results.map(result => result.task), [1, 2, 3, 4, 5]);
    assert.ok(results.every(result => result.params.fixture && result.workerId > 0));
  } finally {
    await pool.destroy();
  }
});

test('CSS minimizer serializes options into a real worker', {timeout: 30000}, async () => {
  const serialize = cssRequire('serialize-javascript');
  const {Worker} = cssRequire('jest-worker');
  const CssMinimizerPlugin = bundlerRequire('css-minimizer-webpack-plugin');
  const worker = new Worker(bundlerRequire.resolve('css-minimizer-webpack-plugin/dist/minify'), {
    numWorkers: 1,
    enableWorkerThreads: true,
  });
  try {
    const input = '/* remove-me */ .foo:is(.a,.b):not([data-x="y"]) {color:#ffffff;width:calc(100% - 0px);margin:0px 0px 0px 0px}';
    const result = await worker.transform(serialize({
      name: 'fixture.css',
      input,
      inputSourceMap: null,
      minimizer: {implementation: CssMinimizerPlugin.cssnanoMinify, options: {}},
    }));
    assert.deepEqual(result.errors, []);
    const output = result.outputs.at(-1).code;
    assert.ok(output.length < input.length);
    assert.ok(!output.includes('remove-me'));
    assert.ok(output.includes(':is(') && output.includes(':not(') && output.includes('[data-x='));
    assert.match(output, /width:100%/);
  } finally {
    await worker.end();
  }
});

test('Copy plugin preserves transformed assets and cache hits', {timeout: 30000}, async () => {
  const webpack = bundlerRequire('webpack');
  const CopyPlugin = bundlerRequire('copy-webpack-plugin');
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'bostonmesh-copy-'));
  let compiler;
  let transforms = 0;
  try {
    await fs.writeFile(path.join(directory, 'source.txt'), 'Boston Mesh fixture');
    compiler = webpack({
      mode: 'production',
      context: directory,
      entry: {},
      output: {path: path.join(directory, 'output')},
      cache: {type: 'memory'},
      plugins: [new CopyPlugin({patterns: [{
        from: 'source.txt',
        to: 'copied.txt',
        transform: {
          transformer(content) {
            transforms++;
            return Buffer.from(content.toString().toUpperCase());
          },
          cache: {keys: defaults => ({...defaults, fixture: 'copy-cache-regression'})},
        },
      }]})],
    });
    const run = () => new Promise((resolve, reject) => compiler.run((error, stats) => {
      if (error) return reject(error);
      if (stats.hasErrors()) return reject(new Error(stats.toString({all: false, errors: true})));
      resolve();
    }));
    await run();
    await run();
    assert.equal(await fs.readFile(path.join(directory, 'output/copied.txt'), 'utf8'), 'BOSTON MESH FIXTURE');
    assert.equal(transforms, 1);
  } finally {
    if (compiler) await new Promise((resolve, reject) => compiler.close(error => error ? reject(error) : resolve()));
    await fs.rm(directory, {recursive: true, force: true});
  }
});

test('SockJS retains the CommonJS UUID v4 interface', () => {
  const {v4, validate, version} = sockjsRequire('uuid');
  const ids = Array.from({length: 1000}, () => v4());
  assert.equal(new Set(ids).size, 1000);
  assert.ok(ids.every(id => validate(id) && version(id) === 4));
});

test('SockJS consumers resolve a patched WebSocket driver', () => {
  const semver = coreRequire('semver');
  const fayeRequire = createRequire(sockjsRequire.resolve('faye-websocket/package.json'));
  for (const consumer of [sockjsRequire, fayeRequire]) {
    const {version} = consumer('websocket-driver/package.json');
    assert.ok(semver.satisfies(version, '>=0.8.3 <0.9.0'), `Unreviewed WebSocket driver: ${version}`);
  }
});

test('WebSocket driver buffers an early client frame until the handshake starts', () => {
  const Driver = sockjsRequire('websocket-driver');
  const driver = Driver.http({
    method: 'GET',
    url: '/sock/websocket',
    headers: {
      host: 'localhost',
      connection: 'Upgrade',
      upgrade: 'websocket',
      'sec-websocket-key': 'dGhlIHNhbXBsZSBub25jZQ==',
      'sec-websocket-version': '13',
    },
    connection: {encrypted: false},
  }, {maxLength: 64});
  const messages = [];
  const errors = [];
  driver.on('message', event => messages.push(event.data));
  driver.on('error', error => errors.push(error));
  driver.io.on('data', () => {});

  // A complete masked RFC6455 text frame can arrive in the HTTP upgrade head.
  assert.doesNotThrow(
    () => driver.io.write(Buffer.from([0x81, 0x82, 0, 0, 0, 0, 0x48, 0x69])),
    'A client frame in the upgrade head must not crash before the handshake starts',
  );
  assert.deepEqual(messages, []);
  assert.equal(driver.start(), true);
  assert.deepEqual(messages, ['Hi']);
  assert.deepEqual(errors, []);
  driver.close();
});

test('WebSocket driver rejects obsolete draft handshakes by default', () => {
  const Driver = sockjsRequire('websocket-driver');
  const driver = Driver.http({
    method: 'GET',
    url: '/sock/websocket',
    headers: {
      host: 'localhost',
      connection: 'Upgrade',
      upgrade: 'websocket',
      origin: 'http://localhost',
    },
    connection: {encrypted: false},
  }, {});
  let opened = false;
  let handshakeError;
  driver.on('open', () => { opened = true; });
  driver.on('error', error => { handshakeError = error; });
  driver.io.on('data', () => {});

  assert.equal(driver.start(), false, 'Legacy WebSocket drafts must not be enabled implicitly');
  assert.equal(opened, false);
  assert.ok(handshakeError instanceof Error);
});

test('SockJS echoes over real WebSockets with distinct valid connection IDs', {timeout: 15000}, async () => {
  const sockjs = devServerRequire('sockjs');
  const {validate, version} = sockjsRequire('uuid');
  const server = http.createServer();
  const socketServer = sockjs.createServer({log() {}});
  const connectionIds = [];
  socketServer.on('connection', connection => {
    connectionIds.push(connection.id);
    connection.on('data', data => connection.write(data));
  });
  socketServer.installHandlers(server, {prefix: '/sock'});
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  async function echo() {
    const socket = new WebSocket(`ws://127.0.0.1:${server.address().port}/sock/websocket`);
    try {
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('SockJS echo timed out')), 5000);
        const finish = error => {
          clearTimeout(timer);
          error ? reject(error) : resolve();
        };
        socket.addEventListener('open', () => socket.send('security-update-regression'), {once: true});
        socket.addEventListener('message', event => {
          try {
            assert.equal(event.data, 'security-update-regression');
            finish();
          } catch (error) {
            finish(error);
          }
        }, {once: true});
        socket.addEventListener('error', () => finish(new Error('SockJS WebSocket failed')), {once: true});
      });
    } finally {
      socket.close();
    }
  }
  try {
    await echo();
    await echo();
    assert.equal(connectionIds.length, 2);
    assert.notEqual(connectionIds[0], connectionIds[1]);
    assert.ok(connectionIds.every(id => validate(id) && version(id) === 4));
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
