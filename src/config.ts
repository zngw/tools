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
  },
  links: {
    github: 'https://github.com/zngw/tools',
  },
} as const;
