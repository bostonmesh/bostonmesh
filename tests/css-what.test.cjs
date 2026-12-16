'use strict';

const assert = require('node:assert/strict');
const {createRequire} = require('node:module');
const {test} = require('node:test');

// Resolve each path from its parent: RenderKid and Cheerio use different
// css-select majors, and npm can install a nested parser for either one.
const from = (parent, name) => createRequire(parent.resolve(name));
const core = from(require, '@docusaurus/core/package.json');
const preset = from(require, '@docusaurus/preset-classic');
const blog = from(preset, '@docusaurus/plugin-content-blog');
const cheerio = from(blog, 'cheerio');
const select = from(cheerio, 'cheerio-select');
const html = from(core, 'html-webpack-plugin');
const renderKid = from(from(html, 'pretty-error'), 'renderkid');
const svgr = from(from(preset, '@docusaurus/plugin-svgr'), '@svgr/webpack');
const plugin = from(svgr, '@svgr/plugin-svgo');
const svgo = from(plugin, 'svgo');

test('all selector consumers load a patched css-what and round-trip selectors', () => {
  const semver = core('semver');
  for (const consumer of [select, svgo, from(select, 'css-select'),
    from(svgo, 'css-select'), from(renderKid, 'css-select')]) {
    const {version} = consumer('css-what/package.json');
    assert.ok(semver.satisfies(version, '^8.1.0'),
      `Unexpected css-what ${version} at ${consumer.resolve('css-what')}`);
    const {parse, stringify} = consumer('css-what');
    const tokens = parse('g.map > path[data-region="BOS"]:not(.offline)');
    assert.deepEqual(parse(stringify(tokens)), tokens);
  }
});

test('Cheerio selects matching elements and PrettyError renders a diagnostic', () => {
  const $ = blog('cheerio').load('<ul><li class="node">A</li><li class="node offline">B</li></ul>');
  assert.equal($('ul > li.node:not(.offline)').text(), 'A');
  const PrettyError = html('pretty-error');
  const message = new PrettyError().withoutColors().render(new Error('build fixture'));
  assert.match(message, /Error: build fixture/);
});

test('SVGO applies a compound selector and preserves its gradient reference', () => {
  const {optimize} = plugin('svgo');
  const result = optimize(`<svg xmlns="http://www.w3.org/2000/svg">
    <style>g.map > path.active { fill: url(#paint); stroke: red }</style>
    <defs><linearGradient id="paint"><stop stop-color="blue"/></linearGradient></defs>
    <g class="map"><path class="active" d="M0 0h8v8H0z"/></g>
  </svg>`, {plugins: ['inlineStyles', 'convertStyleToAttrs']});
  const $ = blog('cheerio').load(result.data, {xmlMode: true});
  assert.equal($('linearGradient#paint').length, 1);
  assert.equal($('path').attr('fill'), 'url(#paint)');
  assert.equal($('path').attr('stroke'), 'red');
});
