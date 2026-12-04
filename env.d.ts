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
}

declare module '*.vue' {
  import type { ComponentOptions } from 'vue';
  const Component: ComponentOptions;
  export default Component;
}
