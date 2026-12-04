/// <reference types="vite/client" />

declare const __APP_GIT_VERSION__: string;

interface ImportMetaEnv {
  /** 是否显示顶部「赞赏」按钮：true / 1 / yes / on 开启，缺省或 false 关闭 */
  readonly VITE_SHOW_REWARD_BUTTON?: string;
}

declare module '*.vue' {
  import type { ComponentOptions } from 'vue';
  const Component: ComponentOptions;
  export default Component;
}
