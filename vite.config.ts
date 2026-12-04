import { execSync } from 'node:child_process';
import { fileURLToPath, URL } from 'node:url';

import vue from '@vitejs/plugin-vue';
import Unocss from 'unocss/vite';
import AutoImport from 'unplugin-auto-import/vite';
import { NaiveUiResolver } from 'unplugin-vue-components/resolvers';
import Components from 'unplugin-vue-components/vite';
import { defineConfig, loadEnv } from 'vite';

// 编译期读取 git 版本（tag/短哈希，工作区有改动时带 -dirty）。
// 无 git 环境或源码包部署时可用 GIT_VERSION 环境变量覆盖，最终回退为 unknown。
function getGitVersion(): string {
  try {
    return execSync('git describe --tags --always --dirty', {
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim();
  }
  catch {
    return 'unknown';
  }
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // 本地 .env / .env.local 与平台构建环境变量统一在这里读取；
  // 已存在的进程环境变量优先，方便 Cloudflare Pages / 阿里云 ESA Pages 注入。
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env };
  const baseUrl = env.BASE_URL || '/';
  const gitVersion = env.GIT_VERSION || getGitVersion();

  return {
    define: {
      __APP_GIT_VERSION__: JSON.stringify(gitVersion),
    },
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
  };
});