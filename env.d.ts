/// <reference types="vite/client" />

declare const __APP_GIT_VERSION__: string;

interface ImportMetaEnv {
  /** 是否显示顶部「赞赏」按钮：true / 1 / yes / on 开启，缺省或 false 关闭 */
  readonly VITE_SHOW_REWARD_BUTTON?: string;
  /** ICP 备案号，非空时显示在侧边栏底部版权信息下方 */
  readonly VITE_ICP_NUMBER?: string;
  /** Umami 地址，可填站点根地址或完整脚本地址；与站点 ID 同时非空时启用统计 */
  readonly VITE_UMAMI_URL?: string;
  /** Umami 站点 ID；与地址同时非空时启用统计 */
  readonly VITE_UMAMI_SITE_ID?: string;
  /** AdSense 客户端 ID（ca-pub-xxxxxxxx），非空时加载 AdSense 脚本 */
  readonly VITE_ADSENSE_CLIENT?: string;
  /**
   * 自建 HTTP 代理地址；留空默认使用内置函数 /api/http-proxy（Cloudflare / ESA 部署）。
   * 填 off / none / false / disabled / 0 可完全禁用代理，只走浏览器直连。
   */
  readonly VITE_HTTP_PROXY_URL?: string;
  /** 可选的代理访问令牌，需与服务端 HTTP_PROXY_TOKEN 一致 */
  readonly VITE_HTTP_PROXY_TOKEN?: string;
}

declare module '*.vue' {
  import type { ComponentOptions } from 'vue';
  const Component: ComponentOptions;
  export default Component;
}
