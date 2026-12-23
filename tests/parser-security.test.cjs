'use strict';

const assert = require('node:assert/strict');
const {createRequire} = require('node:module');
const {resolve} = require('node:path');
const {test} = require('node:test');
const {packages} = require('../package-lock.json');
const semver = createRequire(require.resolve('@docusaurus/core/package.json'))('semver');

for (const name of ['parse5', 'domutils']) {
  test(`all ${name} consumers load the patched implementation`, () => {
    const target = name === 'domutils' ? 'domutils-patched' : name;
    const range = name === 'domutils' ? '^4.1.2' : '^8.1.1';
    const {version} = require(`../node_modules/${target}/package.json`);
    assert.ok(semver.satisfies(version, range), `${target} ${version}`);
    const method = name === 'domutils' ? 'findAll' : 'parseFragment';
    const consumers = Object.entries(packages).filter(([path, pkg]) => path && pkg.dependencies?.[name]);
    assert.ok(consumers.length);
    for (const [path] of consumers) {
      const from = createRequire(resolve(__dirname, '..', path, 'package.json'));
      assert.equal(from(name)[method], require(target)[method], path);
    }
  });
}

test('raw HTML survives Markdown processing', async () => {
  const {raw} = await import('hast-util-raw');
  const tree = raw({type: 'root', children: [{type: 'raw', value: '<b>Mesh &amp; Radio</b>'}]});
  assert.equal(tree.children[0].tagName, 'b');
  assert.equal(tree.children[0].children[0].value, 'Mesh & Radio');
});
