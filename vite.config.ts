import { fileURLToPath, URL } from 'node:url';

import vue from '@vitejs/plugin-vue';
import Unocss from 'unocss/vite';
import AutoImport from 'unplugin-auto-import/vite';
import { NaiveUiResolver } from 'unplugin-vue-components/resolvers';
import Components from 'unplugin-vue-components/vite';
import { defineConfig } from 'vite';

const baseUrl = process.env.BASE_URL ?? '/';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    AutoImport({
      imports: [
        'vue',
        'vue-router',
        'vue-i18n',
        '@vueuse/core',
        {
          'naive-ui': ['useDialog', 'useMessage', 'useNotification', 'useLoadingBar'],
        },
      ],
      dts: 'auto-imports.d.ts',
    }),
    vue(),
    Components({
      dirs: ['src/'],
      extensions: ['vue'],
      include: [/\.vue$/, /\.vue\?vue/],
      resolvers: [NaiveUiResolver()],
    }),
    Unocss(),
  ],
  base: baseUrl,
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    target: 'esnext',
    rollupOptions: {
      output: {
        // 加解密类库体积较大且只有部分工具用到，单独拆成一个懒加载 chunk，
        // 避免被合并进首屏入口 chunk。带查询后缀的模块（如 `?url`、`?worker`）交给 vite 处理。
        manualChunks(id: string) {
          if (!id.includes('node_modules') || id.includes('?')) {
            return undefined;
          }

          if (/[\\/]node_modules[\\/](crypto-js|node-forge|@noble|jwt-decode)[\\/]/.test(id)) {
            return 'vendor-crypto';
          }

          return undefined;
        },
      },
    },
  },
});
