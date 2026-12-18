<div align="center">

[**简体中文**](./README.md) · [English](./README_en.md)

# Z-TOOLS · 开发者在线工具箱

一个开箱即用的网页工具箱，收集开发者日常会用到的小工具。
所有计算都在**浏览器本地**完成，输入的内容不会发送到任何服务器。

架构与页面风格参考 [it-tools](https://github.com/CorentinTh/it-tools)，用 Vue 3 + TypeScript 重写，界面文案中英双语。

[![license](https://img.shields.io/badge/license-AGPL--3.0-2080f0.svg)](./LICENSE)
![Vue](https://img.shields.io/badge/Vue-3.5-42b883.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178c6.svg)
![Vite](https://img.shields.io/badge/Vite-5.4-646cff.svg)
![tools](https://img.shields.io/badge/tools-19-2080f0.svg)

</div>

---

<details>
<summary>English summary</summary>

A self-hosted, privacy-first collection of 19 developer utilities (crypto, converters, web).
Everything runs locally in the browser — no data ever leaves your machine.
Built with Vue 3 + TypeScript + Vite + Naive UI, bilingual UI (中文 / English), light & dark themes.
Structure and visual style are inspired by [it-tools](https://github.com/CorentinTh/it-tools).

[Read the full English README →](./README_en.md)

</details>

## 预览

| 首页（浅色） | 首页（暗色） |
| :---: | :---: |
| ![首页（浅色）](./screenshots/home-light.png) | ![首页（暗色）](./screenshots/home-dark.png) |

### 工具页面

| Base64 编码/解码（左右分栏） | AES 加密解密（三栏） | URL 编码/解码 |
| :---: | :---: | :---: |
| ![Base64 编码/解码](./screenshots/tool-base64.png) | ![AES 加密解密](./screenshots/tool-aes.png) | ![URL 编码/解码](./screenshots/tool-url.png) |

| JWT 解析器 | OTP 动态口令生成器 | 日期时间转换器（English 界面） |
| :---: | :---: | :---: |
| ![JWT 解析器](./screenshots/tool-jwt.png) | ![OTP 动态口令生成器](./screenshots/tool-otp.png) | ![日期时间转换器](./screenshots/tool-datetime.png) |

> 截图取自 `pnpm dev` 起的本地实例，1280 px 宽视口、2x 缩放，未做任何修饰。

## 特性

- **纯前端**：无后端、无数据库，构建产物是纯静态文件，任何静态托管都能跑。
- **注册即上线**：新工具只需在 `src/tools/index.ts` 注册，路由、侧边栏菜单、首页卡片、命令面板搜索项全部自动生成。
- **每个工具自带语言包**：`src/tools/<工具>/locales/zh.json`、`en.json` 由插件自动发现并深合并，加工具不用改公共语言文件。
- **中英双语**：优先跟随浏览器语言，用户手动切换后记住选择。
- **明暗双主题**：默认蓝色主色 `#2080f0`，主题、收藏、菜单折叠状态持久化在 localStorage。
- **命令面板搜索**：顶栏搜索框或 `Ctrl / Cmd + K`，fuse.js 模糊匹配，中文关键词可直接搜。
- **响应式布局**：窄屏自动折叠侧边栏，工具内容区支持标准宽度与 `wide`（左右分栏 / 三栏）两种。
- **RSS 与站点地图**：构建时根据工具注册表自动生成 `rss.xml` 和 `sitemap.xml`，侧边栏底部提供入口。
- **可选的统计与广告**：Umami 统计与 Google AdSense 都由环境变量控制，未配置时不加载任何第三方脚本。

## 内置工具

共 19 个工具，分 3 个分类。工具名与页面标题一致，点击可跳到源码目录。

### 加密（Crypto）

| 工具 | 说明 |
| --- | --- |
| [MD5 计算工具](src/tools/md5-encryption/) | 一次算出 32 位大写 / 32 位小写 / 16 位大写 / 16 位小写四种结果，页面下方附 MD5 原理说明与「不适合密码存储」的安全提示 |
| [HMAC 计算工具](src/tools/hmac-generator/) | 左栏参数右栏结果，内容与密钥支持 String / Hex / Base64，字符集 UTF-8 / GBK / ISO-8859-1，算法可选 MD5、SHA1、SHA256、SHA384、SHA512 |
| [DES / 3DES 加密解密](src/tools/des-cipher/) | DES / 3DES，ECB / CBC / CFB / OFB / CTR 模式，PKCS7 / PKCS5 / ZeroPadding / AnsiX923 / Iso10126 / NoPadding 填充，明文 UTF-8 / GBK、密文 Base64 / Hex |
| [AES 加密解密](src/tools/aes-cipher/) | 128 / 192 / 256 位密钥，模式与填充同上，明文支持 UTF-8 / GBK、密文支持 Base64 / Hex |
| [RSA 加密/解密](src/tools/rsa-cipher/) | PEM 密钥（PKCS#1 / PKCS#8），PKCS1 v1.5 与 OAEP 填充，UTF-8 / GBK / ISO-8859-1，Hex / Base64 输出，超长文本可分段 |
| [RSA 签名/验签](src/tools/rsa-signature/) | 私钥签名、公钥验签（SHA1 / SHA256 / SHA384 / SHA512，PKCS#1 v1.5） |
| [RSA 密钥对生成](src/tools/rsa-key-pair-generator/) | 1024 / 2048 / 3072 / 4096 位可选，输出公钥 / 私钥 PEM，生成过程放在 Web Worker 里避免卡界面 |
| [Ed25519 密钥对生成](src/tools/ed25519-key-pair-generator/) | 固定 32 字节密钥，输出 PEM / Hex / Base64，并支持签名与验签 |
| [OTP 动态口令生成器](src/tools/otp-code-generator/) | TOTP，Base32 密钥，可配位数（6 / 7 / 8）、周期与算法（SHA1 / SHA256 / SHA512），带倒计时进度与可扫码导入的 `otpauth://` 二维码 |

### 转换器（Converter）

| 工具 | 说明 |
| --- | --- |
| [Base64 编码/解码](src/tools/base64-string-converter/) | 左右分栏，文本 ↔ Base64 双向同时展示，支持 UTF-8 |
| [日期时间转换器](src/tools/date-time-converter/) | 10 种格式互转：本地化字符串、ISO 8601、ISO 9075、RFC 3339、RFC 7231、Unix 秒、毫秒时间戳、UTC、Mongo ObjectID、Excel 序列值；输入时自动识别并切换输入格式 |
| [JSON/YAML/TOML 互转](src/tools/data-format-converter/) | 任意源格式与目标格式实时互转，支持交换输入输出，TOML 根节点与 null 限制会给出明确错误提示 |
| [JSON/YAML/TOML 验证](src/tools/data-format-validator/) | 实时校验语法并显示行列位置与代码片段，一键按 2 空格缩进美化；YAML 保留注释与多文档结构 |
| [JSON 压缩](src/tools/json-minifier/) | 实时校验语法，删除字符串外的空白与换行压缩成单行，并显示压缩前后体积；不改变数字写法、键顺序与转义 |

### Web

| 工具 | 说明 |
| --- | --- |
| [HTTP 接口测试](src/tools/http-request/) | 默认经内置代理转发（纯静态部署自动回退为浏览器直连）：GET / POST / PUT / PATCH / DELETE / HEAD / OPTIONS，查询参数、请求头、JSON / 文本 / 表单请求体与 Bearer / Basic 认证，展示状态码、耗时、大小、响应头与格式化响应体，支持复制为 cURL、复制与下载响应 |
| [IP 查询](src/tools/ip-query/) | 查询 IPv4 / IPv6 地址的国家、省份、城市、区县与运营商，留空可查询当前访问 IP；展示原始 JSON，支持回车查询与一键复制 IP |
| [URL 编码/解码](src/tools/url-encoder/) | `encodeURIComponent` / `encodeURI` / `escape` 及对应解码，编码解码两卡并排 |
| [JWT 解析器](src/tools/jwt-parser/) | 解析 Header 与 Payload，标注标准声明含义、时间类声明转可读日期、是否过期 |
| [SSL 证书检测](src/tools/ssl-certificate-checker/) | 粘贴或上传 PEM / CRT / CER / DER 证书，离线解析主体、颁发者、有效期、SAN、密钥用途与指纹，并检查域名是否被证书覆盖 |

## 快速开始

环境要求：**Node 22**（本项目在 Node 22.16 上开发验证，依赖要求 ≥ 20.19）、**pnpm**（仓库锁定 `pnpm@10.12.1`，建议先 `corepack enable` 自动对齐版本）。

```bash
pnpm install      # 安装依赖
pnpm dev          # 启动开发服务器（默认 http://localhost:5173），代理自动回退为直连
pnpm dev:worker   # 构建后用 Wrangler 启动 Worker 环境（默认 http://localhost:8787），可测试代理
pnpm build        # 构建生产版本，产物在 dist/
pnpm preview      # 本地预览构建结果（端口 5050）
pnpm typecheck    # 类型检查（分别检查 tsconfig.app.json 与 tsconfig.node.json）
```

用 npm / yarn 也可以，把 `pnpm` 换成对应命令即可。

## 部署

```bash
# 部署在域名根路径
pnpm build

# 部署在子路径（如 GitHub Pages 项目页 /tools/）
BASE_URL=/tools/ pnpm build
```

`dist/` 是静态文件，可部署到任意静态托管；路由使用 History 模式，需要把未命中的路径回退到 `index.html`。HTTP 接口测试的代理由平台边缘函数提供，纯静态托管没有函数后端时会自动回退为浏览器直连。仓库已内置 Cloudflare Workers（静态资源）与阿里云 ESA Pages 的工程文件，两个平台都会优先读取仓库内的配置。

### Cloudflare Workers（静态资源）

| 文件 | 作用 |
| --- | --- |
| `wrangler.toml` | Worker 配置：项目名 `z-tools`、入口 `src/worker-entry.ts`、静态目录 `dist`、`/api/*` 优先进入 Worker、SPA 回退 |
| `src/worker-entry.ts` | Cloudflare Worker 入口：`/api/http-proxy` 交给共享代理核心，其余请求交给静态资源绑定 |
| `public/_headers` | 带哈希资源的长缓存与基础安全响应头 |
| `.nvmrc` | 构建使用的 Node 版本（22.16.0） |

> SPA 路由回退由 `wrangler.toml` 的 `not_found_handling = "single-page-application"` 处理，不再使用 Pages 的 `_redirects`。

**Git 集成部署（Workers Builds，无需额外 Token）**：Cloudflare Dashboard → Workers & Pages → 创建 Worker 并连接本仓库，构建配置填：

- Build command：`pnpm build`
- Deploy command：`npx wrangler deploy`
- Non-production deploy command：`npx wrangler versions upload`
- Framework preset / 输出目录：无需填写（由 `wrangler.toml` 提供）
- 环境变量（Build variables and secrets）：需要「赞赏」按钮时加 `VITE_SHOW_REWARD_BUTTON=true`；子路径部署时加 `BASE_URL=/子路径/`；RSS / 站点地图里的站点地址用 `SITE_URL=https://你的域名` 指定；如需启用代理访问令牌，再加 `VITE_HTTP_PROXY_TOKEN`（与服务端 `HTTP_PROXY_TOKEN` 一致）

> **Deploy command 选 `npx wrangler deploy` 即可**：仓库已经配置好 Worker 入口 `src/worker-entry.ts` 和静态资源目录 `dist`，`wrangler deploy` 会同时发布 Worker 与静态资源，不会再出现 `Missing entry-point to Worker script or to assets directory`。如果控制台只提供下拉选项，选这一项；非生产分支用 `npx wrangler versions upload` 生成预览而不覆盖生产。

> **版本号回退**：Cloudflare 构建环境是浅克隆，通常拿不到历史标签，侧边栏版本号会回退到 `package.json` 的 `version`（`1.0.0` 显示为 `v1.0.0`）。发布新版本时记得同步修改 `package.json`，或在构建变量中设置 `GIT_VERSION=v1.0.0`。

部署成功后地址是 `https://<你的 Worker 名>.<账号子域>.workers.dev`（或你绑定的自定义域名），之后每次推送到 `main` 都会自动构建发布；可在 Worker 的 Settings → Domains & Routes 中绑定域名。

> **`rss.xml` / `sitemap.xml` 的站点地址在构建时写入**：这两个文件由 `pnpm build` 生成，只认构建阶段能读到的 `SITE_URL`。Cloudflare 的运行时变量（Settings → Variables and Secrets）不参与构建，必须写进 **Settings → Build → Build variables and secrets**；并且改完变量后要**重新触发一次构建**（推送提交，或在部署记录里点 Retry build），只改环境变量不会改变线上已有的旧文件。构建日志会打印实际使用的地址与来源，未设置时还会给出提示。

**命令行部署**（可选，需要先 `npx wrangler login` 或设置 `CLOUDFLARE_API_TOKEN`，Git 集成部署不需要）：

```bash
pnpm build
npx wrangler deploy
```

`package.json` 锁定 `pnpm@10.12.1`，Cloudflare 构建环境会通过 Corepack 使用该版本；如构建日志提示版本不符，可设置 `PNPM_VERSION=10.12.1`。

#### HTTP 接口测试代理

「HTTP 接口测试」默认通过本站内置代理 `/api/http-proxy` 转发请求，因此可以测试未开启跨域（CORS）的接口。代理核心逻辑在 `src/server/http-proxy.ts`，只依赖 Web 标准 API，由两个平台各提供一个很薄的入口：

| 平台 | 入口 | 说明 |
| --- | --- | --- |
| Cloudflare Workers | `src/worker-entry.ts` | 默认导出 `fetch`；`/api/*` 由 `run_worker_first` 先进入 Worker，其余交给 `ASSETS` 绑定 |
| 阿里云 ESA Pages | `src/esa-entry.ts` | `esa.jsonc` 的 `entry` 指向它，导出 `export default { async fetch(request, env) }` |

> 如果以后要改回 Cloudflare Pages 部署，可以复用 `src/server/http-proxy.ts`，新增一个导出 `onRequest` 的 `functions/api/http-proxy.ts` 即可；当前仓库按 Workers 部署，没有包含 Pages 专用文件。

前端默认请求相对路径 `/api/http-proxy`，无需额外配置。**纯静态部署**（本地 `pnpm dev`、Nginx 只托管 `dist/`、GitHub Pages 等）没有函数后端，代理不可用时前端会自动回退为浏览器直连，工具仍可正常使用，只是受目标 CORS 限制。想彻底禁用代理只走直连，可把 `VITE_HTTP_PROXY_URL` 设为 `off`。

需要访问令牌时，在 Cloudflare Worker 的 Settings → Variables and Secrets（Production 与 Preview 都加）或 ESA 项目的函数变量中设置：

- `VITE_HTTP_PROXY_TOKEN` 与 `HTTP_PROXY_TOKEN` 设为同一个值，函数才会接受请求。

函数的可选服务端变量：

| 变量 | 说明 | 默认 |
| --- | --- | --- |
| `HTTP_PROXY_TOKEN` | 访问令牌；设置后要求前端 `VITE_HTTP_PROXY_TOKEN` 一致 | 不校验 |
| `HTTP_PROXY_ALLOWED_ORIGINS` | 允许调用代理的来源，逗号分隔；缺省仅允许同源。独立 Worker / 自定义代理地址部署时填站点地址 | 同源 |
| `HTTP_PROXY_ALLOWED_HOSTS` | 允许转发的目标域名，逗号分隔，支持 `*.example.com` | 不限制（仍拦截内网/回环地址） |
| `HTTP_PROXY_TIMEOUT_MS` | 上游超时，毫秒；ESA 网关等待上限为 10 秒，默认值已按此收敛 | `8000` |
| `HTTP_PROXY_MAX_REDIRECTS` | 最多跟随的重定向次数；ESA 单次最多 4 个 fetch 子请求，默认值已按此收敛 | `2` |
| `HTTP_PROXY_MAX_BODY_BYTES` | 请求体上限，字节 | `2097152`（2 MiB） |
| `HTTP_PROXY_MAX_RESPONSE_BYTES` | 响应体上限，字节 | `10485760`（10 MiB） |

> 代理是公开可访问的转发端点。建议设置 `HTTP_PROXY_TOKEN` 与 `HTTP_PROXY_ALLOWED_HOSTS`，只允许可信接口；前端的 Token 会打包进静态资源，只能阻止随手调用，不能替代域名白名单。函数已内置内网/回环/云元数据地址拦截、重定向逐跳校验、超时和体积限制。

> ESA 边缘函数限制：单次执行最多 4 个 fetch 子请求、网关等待约 10 秒、目标必须使用域名（不支持纯 IP）、URL 总长不超过 4 KB。默认的超时与重定向次数已按这些限制设置；如果目标接口需要更长的响应时间，建议把代理改成独立 Worker 或自建服务，并通过 `VITE_HTTP_PROXY_URL` 指向它。

### 阿里云 ESA Pages

| 文件 | 作用 |
| --- | --- |
| `esa.jsonc` | 项目名 `z-tools`、安装/构建命令、静态目录、SPA 回退与边缘函数入口 |
| `src/esa-entry.ts` | ESA 边缘函数入口：把 `/api/http-proxy` 交给共享代理核心 |
| `package.json` 的 `engines.node` | 构建使用的 Node 主版本（22） |

`esa.jsonc` 是 ESA Pages 的构建配置来源，优先级高于控制台；修改构建参数后推送仓库即可重新构建：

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

`src/esa-entry.ts` 导出 `export default { async fetch(request, env) }`，只处理 `/api/http-proxy`，其余请求交回静态资源。ESA 在同时启用边缘函数与 `singlePageApplication` 时，导航请求（`Sec-Fetch-Mode: navigate`）会直接返回 `index.html`，不会进入函数；HTTP 工具的请求是 `fetch`（XHR），不受影响。

**Git 集成部署**：ESA 控制台 → 边缘计算和 AI → 函数和 Pages → 创建 → 导入 GitHub 仓库，选择本仓库即可，构建参数由 `esa.jsonc` 提供。需要「赞赏」按钮时，在项目的环境变量中设置 `VITE_SHOW_REWARD_BUTTON=true`。

**命令行部署**（需要 RAM 用户的 AccessKey，建议授予 `AliyunESAFullAccess`）：

```bash
pnpm build
npx esa-cli@latest login
npx esa-cli@latest deploy --name z-tools --assets ./dist
```

CI 中可把凭据放进 `ESA_ACCESS_KEY_ID` / `ESA_ACCESS_KEY_SECRET` 环境变量。未绑定自定义域名时，ESA 提供的是带 Token 的临时预览地址（约 1 小时有效）；正式使用需在 ESA 中绑定已接入并完成备案的域名。

> `public/_headers` 对 Cloudflare Workers 的静态资源生效，ESA Pages 不使用；ESA 的 SPA 回退由 `esa.jsonc` 的 `notFoundStrategy` 处理。`_headers` 会随构建产物一起上传，但不影响 ESA 的访问。

### 其它静态托管

Nginx 需要把未命中的路径回退到 `index.html`：

```nginx
location / {
  root /srv/tools/dist;
  try_files $uri $uri/ /index.html;
}
```

Netlify 放一个 `_redirects`：`/* /index.html 200`；Vercel 用 `vercel.json` 的 rewrites。GitHub Pages 不支持自定义回退规则，直接访问子路由会落到 404 页，常见做法是复制一份 `index.html` 命名为 `404.html`（配合 `BASE_URL=/仓库名/` 构建），或者部署到上面任意一个支持回退的静态托管。

## 环境变量

把 `.env.example` 复制为 `.env`（`.env` 已在 `.gitignore` 中，不会提交），按需修改；`pnpm dev` / `pnpm build` 会自动读取。

| 变量 | 说明 | 默认 |
| --- | --- | --- |
| `VITE_SHOW_REWARD_BUTTON` | 是否显示顶部「赞赏」按钮，`true` / `1` / `yes` / `on` 开启 | 不显示 |
| `VITE_ICP_NUMBER` | ICP 备案号，非空时显示在侧边栏底部版权信息下方，并链接到工信部备案系统 | 不显示 |
| `VITE_UMAMI_URL` | Umami 地址，可填站点根地址或完整脚本地址；与站点 ID 同时非空时启用统计 | 不启用 |
| `VITE_UMAMI_SITE_ID` | Umami 站点 ID；与地址同时非空时启用统计 | 不启用 |
| `VITE_ADSENSE_CLIENT` | Google AdSense 客户端 ID（`ca-pub-xxxxxxxx`，只填 `pub-xxxxxxxx` 会自动补 `ca-`）；非空时加载 `adsbygoogle.js`，留空不加载 | 不启用 |
| `VITE_HTTP_PROXY_URL` | HTTP 接口测试的代理地址；留空默认使用内置 `/api/http-proxy`，填 `off` / `none` 可禁用代理只走直连，也可填自定义代理或独立 Worker 地址 | `/api/http-proxy` |
| `VITE_HTTP_PROXY_TOKEN` | 可选的代理访问令牌，需与服务端 `HTTP_PROXY_TOKEN` 一致 | 不发送 |
| `BASE_URL` | 部署子路径（等同构建时的 `BASE_URL`） | `/` |
| `SITE_URL` | 生成 `rss.xml` / `sitemap.xml` 时使用的站点绝对地址；子路径部署时包含子路径，末尾不要带 `/`。构建时写入文件，修改后需重新构建（平台上是重新部署） | `https://tools.zengwu.com.cn` |
| `GIT_VERSION` | 覆盖侧边栏底部的编译期版本号 | 最近的 git 标签；无标签时用 `package.json` 的 `version`（如 `v1.0.0`） |

Umami 统计在 `VITE_UMAMI_URL` 与 `VITE_UMAMI_SITE_ID` **同时非空**时启用：页面加载后注入跟踪脚本。地址可以填 `https://cloud.umami.is`（自动补 `/script.js`）或完整的 `https://cloud.umami.is/script.js`；Umami 会自动跟踪 SPA 路由切换，无需额外埋点。

Google AdSense 在 `VITE_ADSENSE_CLIENT` 非空时启用：页面加载后注入 `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=<客户端 ID>`；未配置时不会请求任何 AdSense 资源。自动广告与版位在 AdSense 账号内配置，代码无需改动。

部署到 Cloudflare Workers、阿里云 ESA Pages 等平台时，在平台的**构建变量**中设置同名变量即可，构建时会优先使用平台注入的值；`.env` 只用于本地（不提交，平台构建读不到）。注意 Cloudflare Workers 有两套变量：`Settings → Build → Build variables and secrets` 参与构建，`Settings → Variables and Secrets` 是运行时变量、不参与构建，`SITE_URL` 与 `GIT_VERSION` 必须放在前者。

> 只有 `VITE_` 前缀的变量会暴露给浏览器端代码；`BASE_URL`、`SITE_URL`、`GIT_VERSION` 只在构建阶段使用。

## 技术栈

- [Vue 3](https://vuejs.org/) + TypeScript + [Vite](https://vitejs.dev/)
- [Naive UI](https://www.naiveui.com/) 组件库
- [UnoCSS](https://unocss.dev/) 原子化 CSS（含 attributify 模式）
- [Pinia](https://pinia.vuejs.org/) 状态管理
- [Vue Router](https://router.vuejs.org/) 路由（工具路由自动生成）
- [Vue I18n](https://vue-i18n.intlify.dev/) 多语言（内置中文 / English）
- [fuse.js](https://fusejs.io/) 模糊搜索（命令面板）
- [crypto-js](https://github.com/brix/crypto-js) 哈希与对称加密（MD5 / HMAC / AES / DES）
- [node-forge](https://github.com/digitalbazaar/forge) RSA 加解密、签名与密钥对生成
- [@noble/curves](https://github.com/paulmillr/noble-curves) + [@noble/hashes](https://github.com/paulmillr/noble-hashes) Ed25519 与 TOTP
- [jwt-decode](https://github.com/auth0/jwt-decode) JWT 解析
- [@peculiar/x509](https://github.com/PeculiarVentures/x509) X.509 证书解析（含 EC 证书），[reflect-metadata](https://github.com/rbuckton/reflect-metadata) 为其依赖注入提供元数据支持
- [yaml](https://eemeli.org/yaml/) + [smol-toml](https://github.com/squirrelchat/smol-toml) YAML / TOML 解析与序列化
- [@vueuse/core](https://vueuse.org/) 组合式工具集、[Tabler Icons](https://github.com/tabler/tabler-icons) 图标

加解密类库体积较大且只有部分工具用到，构建时通过 `manualChunks` 单独拆成 `vendor-crypto` chunk（约 400 kB，gzip 119 kB），只有打开相关工具才会加载。

## 目录结构

```
├── locales/                     # ★ 公共语言包（zh.json / en.json）
├── public/                      # 静态资源（favicon、赞赏二维码、_headers；构建时生成 rss.xml / sitemap.xml）
├── screenshots/                 # README 截图（仅文档使用，不打包进 dist）
├── scripts/
│   └── generate-feeds.mjs       # 构建前根据工具注册表生成 RSS 与站点地图
├── src/
│   ├── assets/                  # 图片、SVG 等资源
│   ├── components/              # 通用组件（工具卡片、菜单、语言切换、赞赏按钮、可复制输入框等）
│   ├── composable/              # 组合式函数（useCopy、useFuzzySearch、useQueryParam 等）
│   ├── layouts/                 # 布局（基础布局：侧边栏 + 顶栏；工具布局：工具页头部）
│   ├── modules/
│   │   └── command-palette/     # ★ 命令面板搜索（面板组件 + store + 选项组件）
│   ├── pages/                   # 页面（首页、关于、404）
│   ├── plugins/                 # 插件（i18n、naive-ui、Umami 统计）
│   ├── stores/                  # 全局状态（主题、菜单折叠等）
│   ├── tools/                   # ★ 工具目录（每个工具一个文件夹）
│   │   ├── index.ts             # ★ 工具注册表（新增工具在这里注册）
│   │   ├── tool.ts              # defineTool 工具定义辅助函数
│   │   ├── tools.types.ts       # Tool / ToolCategory 类型
│   │   ├── tools.store.ts       # 工具 store（收藏、按分类分组）
│   │   ├── md5-encryption/      # 工具示例：index.ts + vue + service.ts + locales/
│   │   ├── aes-cipher/
│   │   ├── rsa-cipher/
│   │   └── base64-string-converter/
│   ├── ui/                      # c-* 前缀的基础 UI 组件（c-button / c-card / c-input-text / c-select …）
│   ├── App.vue                  # 根组件（主题、布局切换）
│   ├── config.ts                # 应用配置
│   ├── main.ts                  # 入口
│   ├── router.ts                # 路由（根据工具注册表自动生成）
│   └── themes.ts                # Naive UI 明 / 暗主题覆盖
├── .env.example                 # 环境变量示例（复制为 .env 使用）
├── .nvmrc                       # Node 版本（Cloudflare / 本地通用）
├── wrangler.toml                # Cloudflare Workers（静态资源）配置
├── esa.jsonc                    # 阿里云 ESA Pages 项目配置
├── unocss.config.ts             # UnoCSS 配置
└── vite.config.ts               # Vite 配置（base、alias、manualChunks）
```

每个工具目录的约定：

```
src/tools/<tool-name>/
├── index.ts                 # 工具元数据（name / path / description / keywords / icon / 选项）
├── <tool-name>.vue          # 页面组件
├── <tool-name>.service.ts   # （可选）纯逻辑，便于复用与单独验证
└── locales/                 # （可选）本工具的文案，自动合并进全局语言包
    ├── zh.json
    └── en.json
```

## 如何添加一个新工具

1. 新建目录 `src/tools/hash-text/`，按下例写 `index.ts`：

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
  redirectFrom: ['/hash'],                // 可选：旧路径重定向
  wide: true,                            // 可选：内容区放宽到 1000px（左右分栏的工具需要）
  createdAt: new Date('2026-12-03'),     // 可选：两周内首页自动标记 NEW
});
```

2. 写页面 `hash-text.vue` 与（可选）`hash-text.service.ts`。
3. 写本工具的语言包 `src/tools/hash-text/locales/zh.json`（`en.json` 的 key 必须完全一致）：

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

`src/plugins/i18n.plugin.ts` 用 `import.meta.glob` 自动发现 `src/tools/*/locales/*.json` 并深合并进全局语言包，**新增工具不需要改动公共 `locales/zh.json`**。

4. 在 `src/tools/index.ts` 注册：

```ts
import { tool as hashText } from './hash-text';

export const toolsByCategory: ToolCategory[] = [
  {
    name: 'Crypto',            // 分类标识符，展示名走 tools.categories.<小写标识符>
    components: [hashText],
  },
];
```

完成。路由、侧边栏菜单项、首页工具卡片、命令面板搜索都会自动生成。提交前跑一次 `pnpm typecheck && pnpm build`。

## 多语言（i18n）

- 公共语言包位于 `locales/zh.json` 与 `locales/en.json`，在 `src/plugins/i18n.plugin.ts` 中注册；工具私有文案放工具目录（见上）。
- 语言选择优先级：**用户手动切换过（localStorage）> 浏览器 / 系统语言检测 > 中文兜底**。
  - 首次访问按 `navigator.languages` / `navigator.language` 的主语言子标签匹配（`zh-CN` → `zh`、`en-US` → `en`）；
  - 自动检测结果不写入 localStorage，只有用户在语言切换器里手动选择后才会记住。
- 新增语言：在 `locales/` 下新建 `<lang>.json`，并在 `src/plugins/i18n.plugin.ts` 的 `messages` 与 `availableLocales` 中登记（检测与兜底逻辑会自动纳入）。
- 文案 key 约定：
  - 界面通用文案：`home.*`、`about.*`、`404.*`、`footer.*`、`localeSelector.*`、`favoriteButton.*`、`toolCard.*`、`copy.*`、`common.*`、`search.*`、`reward.*`
  - 工具标题 / 描述：`tools.<工具目录名>.title` / `.description`
  - 工具内部文案：`tools.<工具目录名>.*`
  - 分类名：`tools.categories.<分类标识符小写>`
- 组件中用 `$t('key')` 或 `const { t } = useI18n()`；注册表等非组件环境用 `translate('key')`（找不到 key 时原样返回，作为回退文案）。

## 工具搜索（命令面板）

参考 it-tools 的 command palette，位于 `src/modules/command-palette/`：

- 入口：顶栏搜索框（点击或 `Ctrl / Cmd + K` 打开，`Esc` 或点击遮罩关闭）。
- 范围：全部工具（名称 / 描述 / keywords / 分类）+ 内置命令（随机工具、切换深色模式、GitHub 仓库、关于页）。
- 模糊匹配：`src/composable/fuzzySearch.ts` 封装 fuse.js，参数配在 `command-palette.store.ts`（`threshold: 0.4`、`ignoreLocation: true`，名称权重 2），中文关键词可直接搜，工具的 `keywords` 里记得带上中文词。
- 结果按分类分组（工具 / 操作 / 外部链接 / 页面），每组最多 5 条；`↑` `↓` 移动，`Enter` 执行，鼠标点击同样可用。
- 新增命令：在 `command-palette.store.ts` 的 `searchOptions` 里加一项（`name` / `description` / `keywords` / `icon` / `category`，再给 `to`、`href` 或 `action` 三者之一）；`action` 类命令默认执行后不关闭面板，需要关闭时加 `closeOnSelect: true`。
- 新工具无需额外配置即可被搜索到。

## 配置

`src/config.ts`：

- `app.version` —— 侧边栏底部显示的版本号，只显示最近的 git 标签（如 `v1.0.0`），不追加提交数、短哈希或 `-dirty`；优先 GitHub Actions 的触发标签，其次 `git describe`，拿不到标签时使用 `package.json` 的 `version`（加 `v` 前缀），最后回退到平台提交 SHA；可用 `GIT_VERSION` 覆盖
- `app.baseUrl` —— 部署的 base 路径（构建时用 `BASE_URL=/sub/ pnpm build` 或 `.env` 覆盖），public 下的静态资源（如赞赏二维码）都按此前缀引用
- `app.showRewardButton` —— 是否显示顶部「赞赏」按钮，由 `VITE_SHOW_REWARD_BUTTON` 控制，默认关闭
- `app.icpNumber` —— ICP 备案号，由 `VITE_ICP_NUMBER` 提供，非空时显示在侧边栏底部版权信息下方
- `app.umamiUrl` / `app.umamiSiteId` —— Umami 统计地址与站点 ID，两者都非空时注入跟踪脚本
- `links.github` —— 顶栏 GitHub 按钮与命令面板「GitHub 仓库」命令跳转的地址，改自己仓库只需改这一处

顶栏「赞赏」按钮弹出二维码窗口，图片放在 `public/reward-wepay.png`（微信）与 `public/reward-alipay.png`（支付宝），组件为 `src/components/RewardButton.vue`，文案在语言包的 `reward.*`。默认不显示，设置 `VITE_SHOW_REWARD_BUTTON=true` 开启；条件渲染在 `src/layouts/base.layout.vue`。

## 正确性与已知限制

实现时做过外部交叉验证（OpenSSL 命令行、Node `crypto`、RFC 测试向量），而非只依赖前端库自身：

- MD5 与业界常见结果一致；16 位 MD5 取 32 位结果的第 9~24 位（这是通行做法，并非标准定义）。
- HMAC 对齐 RFC 4231 测试向量。
- DES / AES 抽样模式（ECB、CBC）的密文与 OpenSSL 逐字节一致，且解密可往返还原、非法密文会给出可读的错误提示。
- RSA 加解密、签名验签与 Node `crypto` 双向互通；Ed25519 生成的 PEM 可被 Node 直接导入并验签。
- TOTP 与独立实现（HMAC-SHA1 + RFC 6238 测试向量）在同一计数器下结果一致。

需要注意的限制：

- **OAEP 参数**：使用 SHA-256 摘要 + MGF1(SHA-1)，等价于 Java 的 `OAEPWithSHA-256AndMGF1Padding` 默认配置；与 OpenSSL / Node 的 `oaepHash: 'sha256'`（MGF1 也用 SHA-256）**不互通**，跨端请两端选同一套参数。
- **分段模式**是 it-tools 风格的分块约定（按 `密钥长度 - 填充开销` 切块），不是标准方案，只适合与本工具或同类实现互通；长文本才需要开启。
- **DES / AES 的密钥与 IV** 固定按 UTF-8 编码；不足分组长度补 `0x00`、超出则截断。加解密两端必须使用相同的模式、填充与明文编码；两个页面的「输入格式」与「输出格式」都会随加密 / 解密自动互换。
- `NoPadding` 不处理非整数倍分组的尾部字节（crypto-js 的已知行为），无填充时请保证明文长度对齐。
- 加密强度取决于浏览器环境，敏感密钥请勿在生产环境用网页生成、复制、粘贴。

## 参与贡献

1. Fork 本仓库，新建分支。
2. `pnpm install`，改动后确保 `pnpm typecheck` 与 `pnpm build` 通过。
3. 新增或修改文案时，`zh.json` 与 `en.json` 的 key 必须保持一致（两边都要补）。
4. 代码风格遵循 `.prettierrc`（含分号、单引号、120 列），提交前可用编辑器格式化。

## 致谢

- [it-tools](https://github.com/CorentinTh/it-tools) —— 架构与交互设计的参考来源
- [Naive UI](https://www.naiveui.com/)、[UnoCSS](https://unocss.dev/)、[VueUse](https://vueuse.org/)、[Tabler Icons](https://tabler.io/icons)
- [crypto-js](https://github.com/brix/crypto-js)、[node-forge](https://github.com/digitalbazaar/forge)、[@noble](https://github.com/paulmillr) 系列密码学库

## License

[AGPL-3.0](./LICENSE)
