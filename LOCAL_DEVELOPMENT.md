# Local Development

This website is built with [Docusaurus](https://docusaurus.io/).

## Install Dependencies

Using yarn:

```bash
yarn
```

Using npm:

```bash
npm i
```

## Run Locally

Using yarn:

```bash
yarn start
```

Using npm:

```bash
npm run start
```

This starts the local development server at `http://localhost:3000` with hot reload.

## Runtime and verification

Use the supported Node.js 24 LTS line selected in `.nvmrc`. With nvm:

```bash
nvm install
nvm use
install_config="$(mktemp)"
printf '%s\n' \
  'allow-scripts=@parcel/watcher,@swc/core,core-js,fsevents' \
  'strict-allow-scripts=true' > "$install_config"
NPM_CONFIG_USERCONFIG="$install_config" npm ci --foreground-scripts
rm -- "$install_config"
npm test
npm run audit:security
npm run build
npm run test:site
```

`npm test` exercises the dependency compatibility boundaries used by Docusaurus:
worker-pool filename isolation and CommonJS worker data, CSS-minifier worker
serialization, Webpack copy caching, CSS selector parsing and SVG optimization,
and SockJS UUID/WebSocket handling.
`npm run audit:security` checks the complete installed dependency tree, including
build tools, and fails on reported moderate-or-higher vulnerabilities. An audit
result describes the advisory feed at that time, not a guarantee of zero risk.

After a build, `npm run test:site` starts the real Docusaurus static server on an
ephemeral loopback port. It checks both protocol pages' unique heading anchors,
the test iframe's standalone content at both parent URL forms, emitted mobile
sizing CSS, and explicit table row groups for stable React hydration. Production
builds also fail on unresolved anchors.

The built-site regressions also check that retired Meshtastic services show their
decommissioning notice without obsolete endpoints, setup instructions, or embeds.

To inspect the generated production artifact locally:

```bash
npm run serve -- --host 127.0.0.1 --port 3000
```

### Security compatibility overrides

The manifest contains narrowly scoped overrides until supported parent releases
adopt the fixed packages:

- `@docusaurus/core` uses Tinypool 2.2+ for the worker-option prototype-pollution
  fixes. Docusaurus still declares the older 1.x range.
- CopyWebpackPlugin 11 and CSS-minimizer-webpack-plugin 5 use
  serialize-javascript 7.1.4+ for serialization security fixes and compatible
  function serialization.
- `css-what` 8.1.0 fixes selector escaping and stack exhaustion during parsing
  and serialization. Cheerio Select, SVGO and both `css-select` versions still
  request 6.x. Node 24 can load the ESM-only 8.x parser from these CommonJS
  consumers. Before removing this override, check `npm ls css-what --all` and
  run the compatibility tests without it to verify every path uses a fixed parser.
- SockJS 0.3.24 uses UUID 11.1.1+, the patched CommonJS-capable release line.
  UUID 12+ removes CommonJS support and is not forced into this consumer.
- WebSocket-driver uses the reviewed 0.8.3+ patch line to fix the published
  handshake, frame-parsing and buffering advisories. SockJS 0.3.24 still requests
  the vulnerable 0.7.x line, so npm cannot resolve this fix automatically. The
  override applies to both SockJS and its Faye WebSocket consumer. Obsolete
  draft-75/76 protocols remain disabled by the patched driver's default;
  modern RFC6455 WebSocket echo, early-frame handling and dev-server startup
  are verified without enabling the old protocols or suppressing the audit.

These are tested compatibility exceptions, not upstream-parent support claims.
Re-run the regressions and a real production build when changing them. Remove an
override once a supported parent update supplies an appropriate fixed dependency.

### Automated checks and Dependabot

The test workflow checks pushes to `dev` and pull requests targeting `dev` or
`main`. It runs the compatibility regressions, dependency audit, site build, and
built-site regressions. Production deployment remains restricted to pushes to
`main`.

`.github/dependabot.yml` proposes weekly npm and GitHub Actions updates targeting
`dev`, grouping the coupled Docusaurus and React packages. GitHub reads this
configuration from the default branch (`main`): a dev-only copy stages the policy
but does not activate scheduled update PRs. Dependabot security alerts and
security-update PRs are separate repository features associated with the default
branch; a clean dev audit does not clear findings against an older main lockfile.
