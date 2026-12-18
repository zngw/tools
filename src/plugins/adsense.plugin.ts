import { config } from '@/config';

const ADSENSE_SCRIPT_ID = 'adsense-script';
const ADSENSE_SCRIPT_SRC = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';

/**
 * 配置了 AdSense 客户端 ID 时注入加载脚本，未配置则完全不加载。
 * 自动广告由 AdSense 账号内的设置控制，脚本是 async 的，不会阻塞首屏。
 */
export function setupAdsense(): void {
  const { adsenseClient } = config.app;

  if (!adsenseClient || document.getElementById(ADSENSE_SCRIPT_ID)) {
    return;
  }

  const script = document.createElement('script');
  script.id = ADSENSE_SCRIPT_ID;
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.src = `${ADSENSE_SCRIPT_SRC}?client=${encodeURIComponent(adsenseClient)}`;
  document.head.appendChild(script);
}
