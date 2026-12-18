function isEnabled(value: string | undefined): boolean {
  return ['true', '1', 'yes', 'on'].includes((value ?? '').trim().toLowerCase());
}

// 支持填写 Umami 站点根地址或完整脚本地址；根地址会自动补上 /script.js。
function normalizeUmamiUrl(value: string | undefined): string {
  const trimmed = (value ?? '').trim();
  if (!trimmed) {
    return '';
  }

  const withProtocol = /^(?:https?:\/\/|\/)/i.test(trimmed) ? trimmed : `https://${trimmed}`;

  return /\.js(?:[?#].*)?$/i.test(withProtocol)
    ? withProtocol
    : `${withProtocol.replace(/\/+$/, '')}/script.js`;
}

// AdSense 的 client 参数形如 ca-pub-xxxxxxxx；只填 pub-xxxxxxxx 时自动补上 ca- 前缀。
function normalizeAdsenseClient(value: string | undefined): string {
  const trimmed = (value ?? '').trim();
  if (!trimmed) {
    return '';
  }
  return /^pub-/i.test(trimmed) ? `ca-${trimmed}` : trimmed;
}

// 自建 HTTP 代理地址：默认使用内置函数 /api/http-proxy。
// - 留空：使用内置代理（Cloudflare / ESA 部署时生效，纯静态部署会自动回退为直连）
// - off / none / false / disabled / 0：完全禁用代理，只走浏览器直连
// - 其他：视为自定义代理地址（相对路径或完整 URL）
function normalizeHttpProxyUrl(value: string | undefined): string {
  const trimmed = (value ?? '').trim();
  if (!trimmed) {
    return '/api/http-proxy';
  }
  if (['off', 'none', 'false', 'disabled', '0'].includes(trimmed.toLowerCase())) {
    return '';
  }
  return trimmed.replace(/\/+$/, '');
}

const httpProxyUrl = normalizeHttpProxyUrl(import.meta.env.VITE_HTTP_PROXY_URL);

export const config = {
  app: {
    name: 'Z-TOOLS',
    version: __APP_GIT_VERSION__,
    baseUrl: import.meta.env.BASE_URL ?? '/',
    env: import.meta.env.MODE,
    showRewardButton: isEnabled(import.meta.env.VITE_SHOW_REWARD_BUTTON),
    icpNumber: (import.meta.env.VITE_ICP_NUMBER ?? '').trim(),
    umamiUrl: normalizeUmamiUrl(import.meta.env.VITE_UMAMI_URL),
    umamiSiteId: (import.meta.env.VITE_UMAMI_SITE_ID ?? '').trim(),
    // AdSense 客户端 ID；留空则不加载 AdSense 脚本
    adsenseClient: normalizeAdsenseClient(import.meta.env.VITE_ADSENSE_CLIENT),
  },
  httpProxy: {
    url: httpProxyUrl,
    token: (import.meta.env.VITE_HTTP_PROXY_TOKEN ?? '').trim(),
    // 是否使用内置同源代理：此时代理不可用（本地 dev / 纯静态托管）会自动回退为直连
    builtin: httpProxyUrl === '/api/http-proxy',
  },
  links: {
    github: 'https://github.com/zngw/tools',
  },
} as const;

/**
 * 把 public 下的静态文件路径拼到部署 base 上，兼容根路径与子路径部署。
 * 例如 withBase('rss.xml') -> /rss.xml 或 /tools/rss.xml。
 */
export function withBase(path: string): string {
  const base = config.app.baseUrl.endsWith('/') ? config.app.baseUrl : `${config.app.baseUrl}/`;
  return `${base}${path.replace(/^\/+/, '')}`;
}
