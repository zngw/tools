# tools

一个网页工具集合 —— 为开发者提供的实用在线工具箱，体验友好、开箱即用。

参考 [it-tools](https://github.com/CorentinTh/it-tools) 的架构与页面风格搭建。

## 技术栈

- [Vue 3](https://vuejs.org/) + TypeScript + [Vite](https://vitejs.dev/)
- [Naive UI](https://www.naiveui.com/) 组件库
- [UnoCSS](https://unocss.dev/) 原子化 CSS（含 attributify 模式）
- [Pinia](https://pinia.vuejs.org/) 状态管理
- [Vue Router](https://router.vuejs.org/) 路由（工具路由自动生成）
- [Vue I18n](https://vue-i18n.intlify.dev/) 多语言（内置中文 / English）
- [fuse.js](https://fusejs.io/) 模糊搜索（命令面板）
- [crypto-js](https://github.com/brix/crypto-js) 对称加密与哈希（MD5 / HMAC / AES / DES）
- [node-forge](https://github.com/digitalbazaar/forge) RSA 加解密、签名与密钥对生成
- [@noble/curves](https://github.com/paulmillr/noble-curves) ed25519 密钥与签名
- [jwt-decode](https://github.com/auth0/jwt-decode) JWT 解析
- [@vueuse](https://vueuse.org/) 工具集
- [@tabler/icons-vue](https://github.com/tabler/tabler-icons) 图标

## 快速开始

```bash
# 安装依赖（或使用 npm / yarn）
pnpm install

# 启动开发服务器
pnpm dev

# 构建生产版本
pnpm build

# 预览构建结果
pnpm preview
```

## 内置工具

| 分类 | 工具 | 说明 |
| --- | --- | --- |
| 加密 | MD5 加密 | 输出 32 位[大/小]、16 位[大/小]四种结果 |
| 加密 | HMAC 计算 | 内容/密钥支持 String、Hex、Base64，算法可选 MD5 / SHA1 / SHA2 / SHA3 系列 |
| 加密 | DES 加密/解密 | DES / 3DES，ECB / CBC / CFB / OFB / CTR，多种填充方式，Hex / Base64 输出 |
| 加密 | AES 加密/解密 | 128 / 192 / 256 位密钥，模式与填充同上，左右分栏 |
| 加密 | RSA 加密/解密 | PEM 密钥，PKCS1 v1.5 / OAEP，支持长文本分段加解密 |
| 加密 | RSA 签名/验签 | 私钥签名、公钥验签，另支持公钥解密 |
| 加密 | RSA 密钥生成 | 256 ~ 16384 位，输出公钥 / 私钥 PEM（Web Worker 加速） |
| 加密 | ed25519 密钥对 | 输出 PEM / Hex / Base64，并支持签名与验签 |
| 加密 | 动态口令（TOTP） | Base32 密钥，可配置位数 / 周期 / 算法，含倒计时与 otpauth URI |
| 转换器 | Base64 编码/解码 | 左右分栏，文本 ↔ Base64 双向转换 |
| 转换器 | 日期时间转换 | 时间戳 / ISO 8601 / RFC 3339 / RFC 7231 / Excel / Mongo ObjectID 等互转 |
| Web | Web 编码/解码 | `encodeURIComponent` / `encodeURI` / `escape` 与对应解码 |
| Web | JWT 解析 | 解析 Header 与 Payload，标注标准声明、过期时间与可读日期 |

## 目录结构

```
├── locales/                     # ★ 语言包（zh.json / en.json）
├── public/                      # 静态资源
├── src/
│   ├── assets/                  # 图片、SVG 等资源
│   ├── components/              # 通用组件（工具卡片、菜单、语言切换、赞赏按钮、可复制输入框等）
│   ├── composable/              # 组合式函数（useCopy、useFuzzySearch、useQueryParam 等）
│   ├── layouts/                 # 布局（基础布局：侧边栏+顶栏；工具布局：工具页头部）
│   ├── modules/
│   │   └── command-palette/     # ★ 命令面板搜索（面板组件 + store + 选项组件）
│   ├── pages/                   # 页面（首页、关于、404）
│   ├── plugins/                 # 插件（naive-ui discrete API）
│   ├── stores/                  # 全局状态（主题、菜单折叠等）
│   ├── tools/                   # ★ 工具目录（每个工具一个文件夹）
│   │   ├── index.ts             # ★ 工具注册表（新增工具在这里注册）
│   │   ├── tool.ts              # defineTool 工具定义辅助函数
│   │   ├── tools.types.ts       # Tool / ToolCategory 类型
│   │   ├── tools.store.ts       # 工具 store（收藏功能）
│   │   ├── md5-encryption/      # 工具示例：自带 locales/zh.json + en.json
│   │   ├── aes-cipher/
│   │   ├── rsa-cipher/
│   │   └── base64-string-converter/
│   ├── ui/                      # c-* 前缀的基础 UI 组件库
│   │   ├── c-button/
│   │   ├── c-card/
│   │   ├── c-input-text/
│   │   ├── c-link/
│   │   ├── c-modal/
│   │   ├── c-select/
│   │   └── c-tooltip/
│   ├── App.vue                  # 根组件（主题、布局切换）
│   ├── config.ts                # 应用配置
│   ├── main.ts                  # 入口
│   ├── router.ts                # 路由（根据工具注册表自动生成）
│   └── themes.ts                # Naive UI 明/暗主题覆盖
├── unocss.config.ts             # UnoCSS 配置
└── vite.config.ts               # Vite 配置
```

## 配置

`src/config.ts`：

- `app.version` —— 侧边栏底部显示的版本号
- `app.baseUrl` —— 部署的 base 路径（构建时用 `BASE_URL=/sub/ pnpm build` 覆盖），public 下的静态资源（如赞赏二维码）都按此前缀引用
- `links.github` —— 顶栏 GitHub 按钮、命令面板「GitHub 仓库」命令跳转的地址（改自己仓库只需改这一处）

顶栏「赞赏」按钮弹出二维码窗口，图片放在 `public/reward-wepay.png`（微信）与 `public/reward-alipay.png`（支付宝），组件为 `src/components/RewardButton.vue`，文案在语言包的 `reward.*`。

## 多语言（i18n）

- 语言包位于 `locales/zh.json` 与 `locales/en.json`，在 `src/plugins/i18n.plugin.ts` 中注册。
- 语言选择优先级：**用户手动切换过（localStorage）> 浏览器/系统语言检测 > 中文兜底**。
  - 首次访问时按 `navigator.languages` / `navigator.language` 的主语言子标签匹配（`zh-CN` → `zh`、`en-US` → `en`），匹配不到受支持的语言则用中文；
  - 自动检测结果不会写入 localStorage，只有用户在语言切换器里手动选择后才记住，之后始终跟随该选择。
- 新增语言：在 `locales/` 下新建 `<lang>.json`，并在 `src/plugins/i18n.plugin.ts` 的 `messages` 与 `availableLocales` 中登记即可（检测与兜底逻辑会自动纳入）。
- 文案 key 约定：
  - 界面通用文案：`home.*`、`about.*`、`404.*`、`favoriteButton.*`、`toolCard.*`、`copy.*`、`common.*`、`search.*`
  - 工具标题/描述：`tools.<工具路径去掉斜杠>.title` / `tools.<工具路径去掉斜杠>.description`
  - 工具内部文案：`tools.<工具路径去掉斜杠>.*`
  - 分类名：`tools.categories.<分类英文名小写>`
- 组件中用 `$t('key')` 或 `const { t } = useI18n()`；工具注册表等非组件环境用 `translate('key')`（找不到 key 时原样返回，作为回退文案）。

## 工具搜索（命令面板）

参考 it-tools 的 command palette 实现，位于 `src/modules/command-palette/`：

- 入口：顶栏的搜索框（点击或 `Ctrl / Cmd + K` 打开，`Esc` 关闭，点击遮罩也可关闭）。
- 搜索范围：全部工具（名称 / 描述 / keywords / 分类）+ 内置命令（随机工具、切换深色模式、GitHub 仓库、关于页）。
- 模糊匹配：`src/composable/fuzzySearch.ts` 封装 fuse.js（`threshold: 0.4`、`ignoreLocation: true`，名称权重 2），中文关键词可直接搜（工具的 `keywords` 里记得带上中文词）。
- 结果按分类分组展示（工具 / 操作 / 外部链接 / 页面），每组最多 5 条；`↑` `↓` 移动选中项，`Enter` 执行，鼠标点击同样可用。
- 新增命令：在 `command-palette.store.ts` 的 `searchOptions` 里加一项（`name` / `description` / `keywords` / `icon` / `category`，再给 `to`、`href` 或 `action` 三者之一）；`action` 类命令默认执行后不关闭面板，需要关闭时加 `closeOnSelect: true`。
- 新工具无需额外配置即可被搜索到（自动来自工具注册表）。

## 如何添加一个新工具

1. 在 `src/tools/` 下新建文件夹，例如 `src/tools/hash-text/`：

```
src/tools/hash-text/
├── index.ts            # 工具定义（元数据）
├── hash-text.vue       # 工具页面组件
├── hash-text.service.ts    # （可选）纯逻辑，方便复用与测试
└── locales/            # ★ 本工具的多语言文案（自动合并进全局语言包）
    ├── zh.json
    └── en.json
```

2. 编写 `index.ts`：

```ts
import { IconEyeOff } from '@tabler/icons-vue';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.hash-text.title'),
  path: '/hash-text',
  description: translate('tools.hash-text.description'),
  keywords: ['hash', 'md5', 'sha', '哈希'],
  component: () => import('./hash-text.vue'),
  icon: IconEyeOff,
  redirectFrom: ['/hash'],   // 可选：旧路径重定向
  wide: true,                // 可选：内容区放宽到 1000px（左右分栏的工具需要）
  createdAt: new Date('2024-01-01'),  // 可选：两周内自动标记 NEW
});
```

3. 编写本工具的语言包 `src/tools/hash-text/locales/zh.json`（`en.json` 的 key 必须完全一致）：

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

`src/plugins/i18n.plugin.ts` 会用 `import.meta.glob` 自动发现 `src/tools/*/locales/*.json` 并深合并进全局语言包，因此**新增工具不需要改动公共 `locales/zh.json`**。组件内文案统一用 `$t('tools.hash-text.xxx')`，非组件环境用 `translate()`。

4. 在 `src/tools/index.ts` 注册：

```ts
import { tool as hashText } from './hash-text';

export const toolsByCategory: ToolCategory[] = [
  {
    name: 'Crypto',                 // 分类标识符，展示名走 tools.categories.<小写标识符>
    components: [hashText],
  },
];
```

完成。路由、侧边栏菜单项、首页工具卡片、命令面板搜索都会自动生成。

## 页面风格

- 左侧 240px 侧边栏：渐变 Logo、按分类折叠的工具菜单、版本信息
- 顶栏：菜单折叠、返回首页、工具搜索（命令面板）、语言切换、GitHub、关于、明暗主题切换、赞赏按钮（弹窗展示微信 / 支付宝收款码）
- 首页：收藏工具 / 最新工具 / 全部工具的卡片网格
- 工具页：大标题 + 描述 + 内容区（默认最大宽度 600px；注册时标记 `wide: true` 的工具放宽到 1000px，用于左右分栏）
- 支持明暗双主题（默认蓝色主色 `#2080f0`），收藏状态、菜单折叠状态等持久化到 localStorage
- 换主色：改 `src/themes.ts` 的 `primaryColor` / `primaryOverrides`，再同步 `unocss.config.ts` 的 `theme.colors.primary`、`index.html` 的 `theme-color`、`public/favicon.svg`，以及 `src/assets/HeroGradient.vue` 与 `RewardButton.vue` 的渐变

## License

MIT
