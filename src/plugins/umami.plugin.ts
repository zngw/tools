import { config } from '@/config';

const UMAMI_SCRIPT_ID = 'umami-tracker';

/**
 * 地址与站点 ID 都非空时注入 Umami 跟踪脚本。
 * Umami 会自动监听 History API，SPA 路由切换无需额外埋点。
 */
export function setupUmami(): void {
  const { umamiUrl, umamiSiteId } = config.app;

  if (!umamiUrl || !umamiSiteId || document.getElementById(UMAMI_SCRIPT_ID)) {
    return;
  }

  const script = document.createElement('script');
  script.id = UMAMI_SCRIPT_ID;
  script.async = true;
  script.src = umamiUrl;
  script.dataset.websiteId = umamiSiteId;
  document.head.appendChild(script);
}