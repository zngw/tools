<div align="center">

[简体中文](./README.md) · [**English**](./README_en.md)

# Z-TOOLS · Developer Online Toolbox

A ready-to-use web toolbox that collects small utilities developers use every day.
All computation happens **locally in your browser** — nothing you enter is sent to any server.

The architecture and page style are inspired by [it-tools](https://github.com/CorentinTh/it-tools), rewritten with Vue 3 + TypeScript, with a bilingual UI (中文 / English).

[![license](https://img.shields.io/badge/license-AGPL--3.0-2080f0.svg)](./LICENSE)
![Vue](https://img.shields.io/badge/Vue-3.5-42b883.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178c6.svg)
![Vite](https://img.shields.io/badge/Vite-5.4-646cff.svg)
![tools](https://img.shields.io/badge/tools-19-2080f0.svg)

</div>

---

<details>
<summary>中文摘要</summary>

一个开箱即用的网页工具箱，收集开发者日常会用到的小工具。所有计算都在浏览器本地完成，输入内容不会发送到任何服务器。使用 Vue 3 + TypeScript + Vite + Naive UI 构建，界面中英双语，支持明暗主题。架构与页面风格参考 [it-tools](https://github.com/CorentinTh/it-tools)。

[阅读完整中文 README →](./README.md)

</details>

## Preview

| Home (light) | Home (dark) |
| :---: | :---: |
| ![Home (light)](./screenshots/home-light-en.png) | ![Home (dark)](./screenshots/home-dark-en.png) |

### Tool pages

| Base64 encode/decode (side by side) | AES encrypt/decrypt (three columns) | URL encode/decode |
| :---: | :---: | :---: |
| ![Base64 encode/decode](./screenshots/tool-base64-en.png) | ![AES encrypt/decrypt](./screenshots/tool-aes-en.png) | ![URL encode/decode](./screenshots/tool-url-en.png) |

| JWT parser | OTP generator | Date-time converter |
| :---: | :---: | :---: |
| ![JWT parser](./screenshots/tool-jwt-en.png) | ![OTP generator](./screenshots/tool-otp-en.png) | ![Date-time converter](./screenshots/tool-datetime-en.png) |

> Screenshots are taken from a local instance started with `pnpm dev`, at a 1280 px wide viewport and 2x scale, with no retouching.

## Features

- **Pure frontend**: no backend or database. The build output is plain static files that run on any static host.
- **Register and ship**: a new tool only needs to be registered in `src/tools/index.ts`; routes, sidebar menu entries, home page cards, and command-palette search entries are all generated automatically.
- **Each tool ships its own locale files**: `src/tools/<tool>/locales/zh.json` and `en.json` are discovered and deep-merged by the plugin — adding a tool never requires touching the shared locale files.
- **Bilingual**: follows the browser language by default, and remembers a manual choice.
- **Light & dark themes**: blue primary color `#2080f0` by default; theme, favorites, and sidebar collapse state persist in localStorage.
- **Command palette search**: top-bar search box or `Ctrl / Cmd + K`, fuzzy matching via fuse.js, and Chinese keywords are directly searchable.
- **Responsive layout**: the sidebar collapses on narrow screens; tool content supports standard width and `wide` (two / three columns).
- **RSS & sitemap**: `rss.xml` and `sitemap.xml` are generated at build time from the tool registry, with links in the sidebar footer.
- **Optional analytics & ads**: Umami analytics and Google AdSense are opt-in via environment variables; no third-party scripts load unless configured.

## Built-in tools

19 tools in 3 categories. Tool names match page titles; click a name to open its source directory.

### Crypto

| Tool | Description |
| --- | --- |
| [MD5 calculator](src/tools/md5-encryption/) | Computes all four forms at once — 32-char uppercase / lowercase and 16-char uppercase / lowercase — with an explanation of MD5 and a security note that it is unsuitable for password storage |
| [HMAC calculator](src/tools/hmac-generator/) | Parameters on the left, result on the right; content and key accept String / Hex / Base64; charsets UTF-8 / GBK / ISO-8859-1; algorithms MD5, SHA1, SHA256, SHA384, SHA512 |
| [DES / 3DES cipher](src/tools/des-cipher/) | DES / 3DES, ECB / CBC / CFB / OFB / CTR modes, PKCS7 / PKCS5 / ZeroPadding / AnsiX923 / Iso10126 / NoPadding padding, plaintext UTF-8 / GBK, ciphertext Base64 / Hex |
| [AES cipher](src/tools/aes-cipher/) | 128 / 192 / 256-bit keys, same modes and padding as above, plaintext UTF-8 / GBK, ciphertext Base64 / Hex |
| [RSA encrypt/decrypt](src/tools/rsa-cipher/) | PEM keys (PKCS#1 / PKCS#8), PKCS1 v1.5 and OAEP padding, UTF-8 / GBK / ISO-8859-1, Hex / Base64 output, chunking for long text |
| [RSA sign/verify](src/tools/rsa-signature/) | Sign with a private key and verify with a public key (SHA1 / SHA256 / SHA384 / SHA512, PKCS#1 v1.5) |
| [RSA key pair generator](src/tools/rsa-key-pair-generator/) | 1024 / 2048 / 3072 / 4096 bits, outputs public / private PEM keys; generation runs in a Web Worker to keep the UI responsive |
| [Ed25519 key pair generator](src/tools/ed25519-key-pair-generator/) | Fixed 32-byte keys, outputs PEM / Hex / Base64, with signing and verification |
| [OTP generator](src/tools/otp-code-generator/) | TOTP with a Base32 secret, configurable digits (6 / 7 / 8), period, and algorithm (SHA1 / SHA256 / SHA512), plus a countdown progress bar and a scannable `otpauth://` QR code |

### Converter

| Tool | Description |
| --- | --- |
| [Base64 encode/decode](src/tools/base64-string-converter/) | Side-by-side layout, text ↔ Base64 shown in both directions at once, UTF-8 supported |
| [Date-time converter](src/tools/date-time-converter/) | Converts among 10 formats: localized string, ISO 8601, ISO 9075, RFC 3339, RFC 7231, Unix seconds, millisecond timestamp, UTC, Mongo ObjectID, Excel serial; auto-detects the input format as you type |
| [JSON/YAML/TOML converter](src/tools/data-format-converter/) | Real-time conversion between any source and target format, with a swap button; TOML root-node and null restrictions produce clear error messages |
| [JSON/YAML/TOML validator](src/tools/data-format-validator/) | Real-time syntax validation with line / column positions and snippets, one-click formatting with 2-space indentation; YAML preserves comments and multi-document structure |
| [JSON minifier](src/tools/json-minifier/) | Real-time syntax validation, removes whitespace and newlines outside strings to produce a single line, and shows the size before and after; does not change number formatting, key order, or escapes |

### Web

| Tool | Description |
| --- | --- |
| [HTTP request tester](src/tools/http-request/) | Forwarded through the built-in proxy by default (falls back to direct browser calls on static-only hosts): GET / POST / PUT / PATCH / DELETE / HEAD / OPTIONS, query params, headers, JSON / text / form bodies and Bearer / Basic auth; shows status, timing, size, response headers and a formatted body, and can copy as cURL, copy or download the response |
| [IP lookup](src/tools/ip-query/) | Looks up the country, province, city, district, and ISP of an IPv4 / IPv6 address; empty input looks up the IP you are visiting from; shows the raw JSON, supports Enter to search, and copies the IP in one click |
| [URL encode/decode](src/tools/url-encoder/) | `encodeURIComponent` / `encodeURI` / `escape` and their decoders, with encode and decode cards side by side |
| [JWT parser](src/tools/jwt-parser/) | Parses the header and payload, annotates standard claims, converts time-related claims to readable dates, and checks expiry |
| [SSL certificate checker](src/tools/ssl-certificate-checker/) | Paste or upload PEM / CRT / CER / DER certificates; offline parsing of subject, issuer, validity, SAN, key usage, and fingerprints, plus checks whether a domain is covered by the certificate |

## Quick start

Requirements: **Node 22** (developed and verified on Node 22.16; dependencies require ≥ 20.19), **pnpm** (the repo pins `pnpm@10.12.1`; run `corepack enable` first to align versions automatically).

```bash
pnpm install      # Install dependencies
pnpm dev          # Start the dev server (default http://localhost:5173); proxy falls back to direct calls
pnpm dev:worker   # Build, then run the Worker runtime with Wrangler (default http://localhost:8787) to test the proxy
pnpm build        # Build for production into dist/
pnpm preview      # Preview the production build locally (port 5050)
pnpm typecheck    # Type-check (tsconfig.app.json and tsconfig.node.json separately)
```

npm / yarn work too — just replace `pnpm` with the corresponding command.

## Deployment

```bash
# Deploy at the domain root
pnpm build

# Deploy under a sub-path (e.g. GitHub Pages project page /tools/)
BASE_URL=/tools/ pnpm build
```

`dist/` contains static files and can be deployed to any static host. Routing uses History mode, so unmatched paths must fall back to `index.html`. The HTTP request tester proxy is provided by platform edge functions; static-only hosts have no function backend and the tester automatically falls back to direct browser requests. The repository ships configuration for Cloudflare Workers (static assets) and Alibaba Cloud ESA Pages; both platforms prefer the in-repo configuration.

### Cloudflare Workers (static assets)

| File | Purpose |
| --- | --- |
| `wrangler.toml` | Worker configuration: name `z-tools`, entry `src/worker-entry.ts`, assets directory `dist`, `/api/*` runs the Worker first, SPA fallback |
| `src/worker-entry.ts` | Cloudflare Worker entry: routes `/api/http-proxy` to the shared proxy core and everything else to the assets binding |
| `public/_headers` | Long-term caching for hashed assets and baseline security headers |
| `.nvmrc` | Node version used for builds (22.16.0) |

> SPA route fallback is handled by `not_found_handling = "single-page-application"` in `wrangler.toml`; the Pages-only `_redirects` file is no longer used.

**Git integration (Workers Builds, no extra token required)**: Cloudflare Dashboard → Workers & Pages → create a Worker and connect this repository, then set:

- Build command: `pnpm build`
- Deploy command: `npx wrangler deploy`
- Non-production deploy command: `npx wrangler versions upload`
- Framework preset / output directory: leave empty (`wrangler.toml` provides them)
- Environment variables (Build variables and secrets): add `VITE_SHOW_REWARD_BUTTON=true` to show the "Reward" button; add `BASE_URL=/sub-path/` when deploying under a sub-path; set `SITE_URL=https://your-domain` for the site URL used in RSS / sitemap; to require a proxy access token, also add `VITE_HTTP_PROXY_TOKEN` (matching the server-side `HTTP_PROXY_TOKEN`)

> **Use `npx wrangler deploy` as the Deploy command**: the repository already defines the Worker entry `src/worker-entry.ts` and the static assets directory `dist`, so `wrangler deploy` publishes both the Worker and the assets. It no longer fails with `Missing entry-point to Worker script or to assets directory`. If the console only offers a dropdown, pick this option; use `npx wrangler versions upload` for non-production branches so previews do not overwrite production.

> **Version fallback**: Cloudflare build environments use a shallow clone and usually cannot see historical tags, so the sidebar version falls back to `version` in `package.json` (`1.0.0` is shown as `v1.0.0`). Bump `package.json` when releasing, or pin the version with `GIT_VERSION=v1.0.0` under build variables.

After deployment the site is available at `https://<your-worker-name>.<account-subdomain>.workers.dev` (or your custom domain); every push to `main` triggers a new build. Bind a custom domain under the Worker's Settings → Domains & Routes.

> **The site URL in `rss.xml` / `sitemap.xml` is baked in at build time**: both files are generated by `pnpm build` and only see the `SITE_URL` available during the build. Cloudflare runtime variables (Settings → Variables and Secrets) are not available to the build, so it must go under **Settings → Build → Build variables and secrets**. Changing the variable also requires **a new build** (push a commit or click Retry build in the deployment history); editing the variable alone leaves the old files in place. The build log prints the resolved URL and where it came from, and warns when it falls back to the default.

**Command-line deployment** (optional; run `npx wrangler login` or set `CLOUDFLARE_API_TOKEN` first, not needed for Git integration):

```bash
pnpm build
npx wrangler deploy
```

`package.json` pins `pnpm@10.12.1`, which Cloudflare build environments use via Corepack; if the build log reports a version mismatch, set `PNPM_VERSION=10.12.1`.

#### HTTP request tester proxy

The HTTP request tester forwards requests through the site's built-in `/api/http-proxy` by default, so APIs without CORS support can be tested. The proxy core lives in `src/server/http-proxy.ts`, depends only on Web standard APIs, and is wrapped by a thin platform entry on each side:

| Platform | Entry | Notes |
| --- | --- | --- |
| Cloudflare Workers | `src/worker-entry.ts` | Default-exports `fetch`; `run_worker_first` sends `/api/*` to the Worker first, and everything else goes to the `ASSETS` binding |
| Alibaba Cloud ESA Pages | `src/esa-entry.ts` | `esa.jsonc` points `entry` at it; exports `export default { async fetch(request, env) }` |

> To switch back to Cloudflare Pages later, reuse `src/server/http-proxy.ts` and add a `functions/api/http-proxy.ts` that exports `onRequest`. This repository targets Workers and does not include Pages-only files.

The frontend calls the relative path `/api/http-proxy`, so no extra configuration is needed. On **static-only deployments** (local `pnpm dev`, Nginx serving only `dist/`, GitHub Pages, etc.) there is no function backend, so the tester automatically falls back to direct browser requests; the tool still works, limited by the target's CORS policy. To disable the proxy entirely, set `VITE_HTTP_PROXY_URL=off`.

To require an access token, set the following in the Cloudflare Worker's Settings → Variables and Secrets (both Production and Preview) or in the ESA project's function variables:

- Set `VITE_HTTP_PROXY_TOKEN` and `HTTP_PROXY_TOKEN` to the same value; the function will then require the token.

Optional server-side variables:

| Variable | Description | Default |
| --- | --- | --- |
| `HTTP_PROXY_TOKEN` | Access token; when set, `VITE_HTTP_PROXY_TOKEN` must match | No check |
| `HTTP_PROXY_ALLOWED_ORIGINS` | Comma-separated origins allowed to call the proxy; same-origin only by default. Set the site origin when deploying as a standalone Worker / custom proxy URL | Same origin |
| `HTTP_PROXY_ALLOWED_HOSTS` | Comma-separated target host allowlist; supports `*.example.com` | Unrestricted (private/loopback addresses are still blocked) |
| `HTTP_PROXY_TIMEOUT_MS` | Upstream timeout in milliseconds; ESA's gateway waits about 10 seconds, so the default is tuned accordingly | `8000` |
| `HTTP_PROXY_MAX_REDIRECTS` | Maximum redirects to follow; ESA allows at most 4 fetch subrequests per invocation, so the default is tuned accordingly | `2` |
| `HTTP_PROXY_MAX_BODY_BYTES` | Request body limit in bytes | `2097152` (2 MiB) |
| `HTTP_PROXY_MAX_RESPONSE_BYTES` | Response body limit in bytes | `10485760` (10 MiB) |

> The proxy is a publicly reachable forwarding endpoint. Prefer setting `HTTP_PROXY_TOKEN` and `HTTP_PROXY_ALLOWED_HOSTS` and only allow trusted APIs. The frontend token is bundled into static assets and only deters casual abuse; it is not a substitute for a host allowlist. The function blocks private/loopback and cloud metadata addresses, validates redirects hop by hop, and enforces timeouts and size limits.

> ESA edge function limits: at most 4 fetch subrequests per invocation, a gateway wait of about 10 seconds, targets must use a domain name (bare IPs are not supported), and URLs are limited to 4 KB. The default timeout and redirect count are tuned for these limits. If a target needs a longer response time, deploy the proxy as a standalone Worker or self-hosted service and point `VITE_HTTP_PROXY_URL` at it.

### Alibaba Cloud ESA Pages

| File | Purpose |
| --- | --- |
| `esa.jsonc` | Project name `z-tools`, install / build commands, static directory, SPA fallback, and edge function entry |
| `src/esa-entry.ts` | ESA edge function entry: routes `/api/http-proxy` to the shared proxy core |
| `engines.node` in `package.json` | Node major version used for builds (22) |

`esa.jsonc` is the source of build configuration for ESA Pages and takes precedence over the console; push changes to the repository to rebuild with new parameters:

```jsonc
{
  "name": "z-tools",
  "description": "Z-TOOLS 开发者在线工具箱",
  "entry": "./src/esa-entry.ts",
  "installCommand": "pnpm install",
  "buildCommand": "pnpm build",
  "assets": {
    "directory": "./dist",
    "notFoundStrategy": "singlePageApplication"
  }
}
```

`src/esa-entry.ts` exports `export default { async fetch(request, env) }`, handles only `/api/http-proxy`, and hands every other request back to static assets. When ESA has both an edge function and `singlePageApplication` enabled, navigation requests (`Sec-Fetch-Mode: navigate`) return `index.html` directly and do not enter the function; HTTP tester requests are `fetch` (XHR) calls and are unaffected.

**Git integration**: ESA console → Edge Computing and AI → Functions and Pages → Create → Import a GitHub repository, then select this repository; build parameters come from `esa.jsonc`. To show the "Reward" button, set `VITE_SHOW_REWARD_BUTTON=true` in the project's environment variables.

**Command-line deployment** (requires a RAM user's AccessKey; `AliyunESAFullAccess` is recommended):

```bash
pnpm build
npx esa-cli@latest login
npx esa-cli@latest deploy --name z-tools --assets ./dist
```

In CI, put credentials in the `ESA_ACCESS_KEY_ID` / `ESA_ACCESS_KEY_SECRET` environment variables. Without a custom domain, ESA provides a tokenized temporary preview URL (valid for about 1 hour); production use requires binding a domain that is already onboarded to ESA and has completed ICP filing.

> `public/_headers` applies to Cloudflare Workers static assets and is ignored by ESA Pages; ESA handles SPA fallback via `notFoundStrategy` in `esa.jsonc`. It is uploaded with the build output but does not affect ESA access.

### Other static hosts

Nginx needs to fall back unmatched paths to `index.html`:

```nginx
location / {
  root /srv/tools/dist;
  try_files $uri $uri/ /index.html;
}
```

Netlify: add a `_redirects` file with `/* /index.html 200`; Vercel: use `rewrites` in `vercel.json`. GitHub Pages does not support custom fallback rules, so direct visits to sub-routes land on the 404 page; a common workaround is to copy `index.html` to `404.html` (build with `BASE_URL=/repo-name/`), or deploy to any of the static hosts above that support fallback.

## Environment variables

Copy `.env.example` to `.env` (`.env` is gitignored and never committed) and adjust as needed; `pnpm dev` / `pnpm build` read it automatically.

| Variable | Description | Default |
| --- | --- | --- |
| `VITE_SHOW_REWARD_BUTTON` | Show the "Reward" button in the header; enable with `true` / `1` / `yes` / `on` | Hidden |
| `VITE_ICP_NUMBER` | ICP filing number; when non-empty, shown below the copyright in the sidebar footer and linked to the MIIT filing system | Hidden |
| `VITE_UMAMI_URL` | Umami URL, either the site root or the full script URL; analytics is enabled when both this and the site ID are non-empty | Disabled |
| `VITE_UMAMI_SITE_ID` | Umami site ID; analytics is enabled when both this and the URL are non-empty | Disabled |
| `VITE_ADSENSE_CLIENT` | Google AdSense client ID (`ca-pub-xxxxxxxx`; a bare `pub-xxxxxxxx` is prefixed with `ca-` automatically); loads `adsbygoogle.js` when non-empty and nothing when empty | Disabled |
| `VITE_HTTP_PROXY_URL` | HTTP request tester proxy URL; empty uses the built-in `/api/http-proxy`, `off` / `none` disables the proxy for direct calls, or set a custom proxy / standalone Worker URL | `/api/http-proxy` |
| `VITE_HTTP_PROXY_TOKEN` | Optional proxy access token; must match the server-side `HTTP_PROXY_TOKEN` | Not sent |
| `BASE_URL` | Deployment sub-path (same as `BASE_URL` at build time) | `/` |
| `SITE_URL` | Absolute site URL used to generate `rss.xml` / `sitemap.xml`; include the sub-path when deploying under one, without a trailing `/`. Baked into the files at build time, so changing it requires a rebuild (a redeploy on platforms) | `https://tools.zengwu.com.cn` |
| `GIT_VERSION` | Override the compile-time version shown at the bottom of the sidebar | The nearest git tag; when no tag is available, `version` from `package.json` (e.g. `v1.0.0`) |

Umami analytics is enabled when **both** `VITE_UMAMI_URL` and `VITE_UMAMI_SITE_ID` are non-empty: the tracker script is injected after the page loads. The URL can be `https://cloud.umami.is` (appends `/script.js` automatically) or the full `https://cloud.umami.is/script.js`; Umami tracks SPA route changes automatically, so no extra instrumentation is needed.

Google AdSense is enabled when `VITE_ADSENSE_CLIENT` is non-empty: `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=<client ID>` is injected after the page loads, and nothing from AdSense is requested when it is empty. Auto ads and ad units are configured in the AdSense account, so no code changes are needed.

When deploying to Cloudflare Workers, Alibaba Cloud ESA Pages, or similar platforms, set the same variables in the platform's **build variables**; values injected by the platform take precedence. `.env` is only for local use (it is not committed, so platform builds cannot see it). Note that Cloudflare Workers has two separate places: `Settings → Build → Build variables and secrets` is available during the build, while `Settings → Variables and Secrets` holds runtime variables and is not; `SITE_URL` and `GIT_VERSION` must go in the former.

> Only variables prefixed with `VITE_` are exposed to browser code; `BASE_URL`, `SITE_URL`, and `GIT_VERSION` are used only during the build.

## Tech stack

- [Vue 3](https://vuejs.org/) + TypeScript + [Vite](https://vitejs.dev/)
- [Naive UI](https://www.naiveui.com/) component library
- [UnoCSS](https://unocss.dev/) atomic CSS (including attributify mode)
- [Pinia](https://pinia.vuejs.org/) state management
- [Vue Router](https://router.vuejs.org/) routing (tool routes generated automatically)
- [Vue I18n](https://vue-i18n.intlify.dev/) i18n (built-in Chinese / English)
- [fuse.js](https://fusejs.io/) fuzzy search (command palette)
- [crypto-js](https://github.com/brix/crypto-js) hashing and symmetric encryption (MD5 / HMAC / AES / DES)
- [node-forge](https://github.com/digitalbazaar/forge) RSA encryption, signing, and key pair generation
- [@noble/curves](https://github.com/paulmillr/noble-curves) + [@noble/hashes](https://github.com/paulmillr/noble-hashes) Ed25519 and TOTP
- [jwt-decode](https://github.com/auth0/jwt-decode) JWT parsing
- [@peculiar/x509](https://github.com/PeculiarVentures/x509) X.509 certificate parsing (including EC certificates); [reflect-metadata](https://github.com/rbuckton/reflect-metadata) supplies metadata for its dependency injection
- [yaml](https://eemeli.org/yaml/) + [smol-toml](https://github.com/squirrelchat/smol-toml) YAML / TOML parsing and serialization
- [@vueuse/core](https://vueuse.org/) composables and [Tabler Icons](https://github.com/tabler/tabler-icons) icons

Crypto libraries are large and used by only some tools; `manualChunks` splits them into a separate `vendor-crypto` chunk (~400 kB, 119 kB gzipped), loaded only when a related tool is opened.

## Project structure

```
├── locales/                     # ★ Shared locale files (zh.json / en.json)
├── public/                      # Static assets (favicon, reward QR codes, _headers; rss.xml / sitemap.xml generated at build time)
├── screenshots/                 # README screenshots (docs only, not bundled into dist)
├── scripts/
│   └── generate-feeds.mjs       # Generates RSS and sitemap from the tool registry before each build
├── src/
│   ├── assets/                  # Images, SVG, and other assets
│   ├── components/              # Shared components (tool card, menu, locale switcher, reward button, copyable input, etc.)
│   ├── composable/              # Composables (useCopy, useFuzzySearch, useQueryParam, etc.)
│   ├── layouts/                 # Layouts (base: sidebar + top bar; tool: tool page header)
│   ├── modules/
│   │   └── command-palette/     # ★ Command palette search (panel component + store + option components)
│   ├── pages/                   # Pages (home, about, 404)
│   ├── plugins/                 # Plugins (i18n, naive-ui, Umami analytics)
│   ├── stores/                  # Global state (theme, sidebar collapse, etc.)
│   ├── tools/                   # ★ Tool directory (one folder per tool)
│   │   ├── index.ts             # ★ Tool registry (register new tools here)
│   │   ├── tool.ts              # defineTool helper
│   │   ├── tools.types.ts       # Tool / ToolCategory types
│   │   ├── tools.store.ts       # Tool store (favorites, grouping by category)
│   │   ├── md5-encryption/      # Example tool: index.ts + vue + service.ts + locales/
│   │   ├── aes-cipher/
│   │   ├── rsa-cipher/
│   │   └── base64-string-converter/
│   ├── ui/                      # Base c-* UI components (c-button / c-card / c-input-text / c-select …)
│   ├── App.vue                  # Root component (theme, layout switching)
│   ├── config.ts                # App configuration
│   ├── main.ts                  # Entry point
│   ├── router.ts                # Routes (generated from the tool registry)
│   └── themes.ts                # Naive UI light / dark theme overrides
├── .env.example                 # Environment variable example (copy to .env)
├── .nvmrc                       # Node version (Cloudflare / local)
├── wrangler.toml                # Cloudflare Workers (static assets) configuration
├── esa.jsonc                    # Alibaba Cloud ESA Pages project configuration
├── unocss.config.ts             # UnoCSS configuration
└── vite.config.ts               # Vite configuration (base, alias, manualChunks)
```

Convention for each tool directory:

```
src/tools/<tool-name>/
├── index.ts                 # Tool metadata (name / path / description / keywords / icon / options)
├── <tool-name>.vue          # Page component
├── <tool-name>.service.ts   # (optional) Pure logic, easier to reuse and test in isolation
└── locales/                 # (optional) Tool-specific text, merged into the global locale files
    ├── zh.json
    └── en.json
```

## How to add a new tool

1. Create `src/tools/hash-text/` and write `index.ts` following this example:

```ts
import { IconHash } from '@tabler/icons-vue';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.hash-text.title'),
  path: '/hash-text',
  description: translate('tools.hash-text.description'),
  keywords: ['hash', 'md5', 'sha', '哈希', '摘要'],
  component: () => import('./hash-text.vue'),
  icon: IconHash,
  redirectFrom: ['/hash'],                // optional: redirect old paths
  wide: true,                            // optional: widen the content area to 1000px (needed for side-by-side tools)
  createdAt: new Date('2026-12-03'),     // optional: the home page marks it NEW for two weeks
});
```

2. Write the page `hash-text.vue` and (optionally) `hash-text.service.ts`.
3. Write the tool's locale file `src/tools/hash-text/locales/zh.json` (keys in `en.json` must match exactly):

```json
{
  "tools": {
    "hash-text": {
      "title": "文本哈希",
      "description": "计算文本的 MD5 / SHA 摘要。",
      "inputPlaceholder": "输入要计算的文本..."
    }
  }
}
```

`src/plugins/i18n.plugin.ts` uses `import.meta.glob` to discover `src/tools/*/locales/*.json` and deep-merges them into the global locale files, so **adding a tool does not require editing the shared `locales/zh.json`**.

4. Register it in `src/tools/index.ts`:

```ts
import { tool as hashText } from './hash-text';

export const toolsByCategory: ToolCategory[] = [
  {
    name: 'Crypto',            // Category identifier; display name comes from tools.categories.<lowercase identifier>
    components: [hashText],
  },
];
```

Done. Routes, sidebar menu entries, home page cards, and command-palette search entries are all generated automatically. Run `pnpm typecheck && pnpm build` before committing.

## Internationalization (i18n)

- Shared locale files live in `locales/zh.json` and `locales/en.json` and are registered in `src/plugins/i18n.plugin.ts`; tool-specific text lives in the tool directory (see above).
- Locale priority: **manual choice (localStorage) > browser / system language detection > Chinese fallback**.
  - On first visit, match the primary language subtag from `navigator.languages` / `navigator.language` (`zh-CN` → `zh`, `en-US` → `en`);
  - The auto-detected result is not written to localStorage; only a manual choice in the locale switcher is remembered.
- Adding a language: create `locales/<lang>.json` and register it in `messages` and `availableLocales` in `src/plugins/i18n.plugin.ts` (detection and fallback pick it up automatically).
- Key conventions:
  - Shared UI text: `home.*`, `about.*`, `404.*`, `footer.*`, `localeSelector.*`, `favoriteButton.*`, `toolCard.*`, `copy.*`, `common.*`, `search.*`, `reward.*`
  - Tool title / description: `tools.<tool-directory>.title` / `.description`
  - Tool-internal text: `tools.<tool-directory>.*`
  - Category names: `tools.categories.<lowercase category identifier>`
- In components use `$t('key')` or `const { t } = useI18n()`; in non-component contexts such as the registry use `translate('key')` (it returns the key unchanged when missing, as a fallback label).

## Tool search (command palette)

Inspired by the it-tools command palette, located in `src/modules/command-palette/`:

- Entry: the top-bar search box (click or press `Ctrl / Cmd + K`; close with `Esc` or by clicking the overlay).
- Scope: all tools (name / description / keywords / category) + built-in commands (random tool, toggle dark mode, GitHub repository, about page).
- Fuzzy matching: `src/composable/fuzzySearch.ts` wraps fuse.js; parameters live in `command-palette.store.ts` (`threshold: 0.4`, `ignoreLocation: true`, name weight 2). Chinese keywords are directly searchable; remember to include Chinese words in a tool's `keywords`.
- Results are grouped by category (tools / actions / external links / pages), at most 5 per group; `↑` `↓` to move, `Enter` to run, and mouse clicks work too.
- Adding a command: add an entry to `searchOptions` in `command-palette.store.ts` (`name` / `description` / `keywords` / `icon` / `category`, plus one of `to`, `href`, or `action`); actions keep the panel open by default — add `closeOnSelect: true` to close it.
- New tools are searchable without extra configuration.

## Configuration

`src/config.ts`:

- `app.version` — version shown at the bottom of the sidebar; only the nearest git tag is shown (e.g. `v1.0.0`), without commit count, short hash, or `-dirty`; the GitHub Actions trigger tag takes priority, then `git describe`, then `version` from `package.json` (prefixed with `v`), and finally a short platform commit SHA; overridable with `GIT_VERSION`
- `app.baseUrl` — deployment base path (override with `BASE_URL=/sub/ pnpm build` or `.env`); static assets under public (such as the reward QR codes) are referenced with this prefix
- `app.showRewardButton` — whether to show the header "Reward" button, controlled by `VITE_SHOW_REWARD_BUTTON`, off by default
- `app.icpNumber` — ICP filing number from `VITE_ICP_NUMBER`; shown below the copyright in the sidebar footer when non-empty
- `app.umamiUrl` / `app.umamiSiteId` — Umami analytics URL and site ID; the tracker is injected when both are non-empty
- `links.github` — target of the header GitHub button and the command-palette "GitHub repository" command; change your repo in this one place

The header "Reward" button opens a QR code dialog. Images live in `public/reward-wepay.png` (WeChat) and `public/reward-alipay.png` (Alipay); the component is `src/components/RewardButton.vue` and the text is under `reward.*` in the locale files. It is hidden by default; set `VITE_SHOW_REWARD_BUTTON=true` to enable it. Conditional rendering is in `src/layouts/base.layout.vue`.

## Correctness and known limitations

The implementation was cross-validated against external references (OpenSSL CLI, Node `crypto`, RFC test vectors) rather than relying only on the frontend libraries:

- MD5 matches common industry results; the 16-char MD5 takes characters 9–24 of the 32-char result (a common convention, not a standard definition).
- HMAC matches RFC 4231 test vectors.
- Sampled DES / AES modes (ECB, CBC) match OpenSSL byte for byte, decryption round-trips, and invalid ciphertext produces a readable error message.
- RSA encryption/decryption and sign/verify interoperate both ways with Node `crypto`; generated Ed25519 PEM keys can be imported and verified directly by Node.
- TOTP matches an independent implementation (HMAC-SHA1 + RFC 6238 test vectors) for the same counter.

Limitations to be aware of:

- **OAEP parameters**: uses a SHA-256 digest + MGF1(SHA-1), equivalent to Java's default `OAEPWithSHA-256AndMGF1Padding`; it is **not interoperable** with OpenSSL / Node's `oaepHash: 'sha256'` (which also uses SHA-256 for MGF1). Pick the same parameter set on both ends.
- **Chunked mode** is an it-tools-style block convention (split by `key length - padding overhead`), not a standard scheme; it only interoperates with this tool or similar implementations. Enable it only for long text.
- **DES / AES keys and IVs** are always encoded as UTF-8; shorter values are padded with `0x00` and longer ones are truncated. Both ends must use the same mode, padding, and plaintext encoding; the "input format" and "output format" on the two pages swap automatically between encrypt and decrypt.
- `NoPadding` does not handle trailing bytes of a non-block-aligned input (a known crypto-js behavior); ensure the plaintext length is aligned when using no padding.
- Encryption strength depends on the browser environment; do not generate, copy, or paste sensitive keys in a web page in production.

## Contributing

1. Fork the repository and create a branch.
2. Run `pnpm install`; make sure `pnpm typecheck` and `pnpm build` pass after your changes.
3. When adding or changing text, keys in `zh.json` and `en.json` must stay in sync (add both).
4. Follow `.prettierrc` (semicolons, single quotes, 120 columns); format with your editor before committing.

## Acknowledgements

- [it-tools](https://github.com/CorentinTh/it-tools) — reference for architecture and interaction design
- [Naive UI](https://www.naiveui.com/), [UnoCSS](https://unocss.dev/), [VueUse](https://vueuse.org/), [Tabler Icons](https://tabler.io/icons)
- [crypto-js](https://github.com/brix/crypto-js), [node-forge](https://github.com/digitalbazaar/forge), and the [@noble](https://github.com/paulmillr) cryptography libraries

## License

[AGPL-3.0](./LICENSE)