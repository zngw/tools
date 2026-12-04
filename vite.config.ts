import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';

import vue from '@vitejs/plugin-vue';
import Unocss from 'unocss/vite';
import AutoImport from 'unplugin-auto-import/vite';
import { NaiveUiResolver } from 'unplugin-vue-components/resolvers';
import Components from 'unplugin-vue-components/vite';
import { defineConfig, loadEnv } from 'vite';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));

function readEnv(...keys: string[]): string {
  for (const key of keys) {
    const value = process.env[key]?.trim();
    if (value) {
      return value;
    }
  }
  return '';
}

// 读取 package.json 的 version 作为无标签时的兜底，统一加 v 前缀（1.0.0 -> v1.0.0）。
function getPackageVersion(): string {
  try {
    const pkg = JSON.parse(
      readFileSync(join(projectRoot, 'package.json'), 'utf8'),
    ) as { version?: string };
    const version = pkg.version?.trim().replace(/^v/i, '');
    return version ? `v${version}` : '';
  }
  catch {
    return '';
  }
}

// 编译期读取版本：只取最近的标签名（如 v1.0.0），
// 不追加提交数、短哈希或 -dirty 后缀。
// 顺序：GitHub Actions 触发标签 -> git describe -> package.json 的 version
// -> 平台注入的提交 SHA；最终可用 GIT_VERSION 覆盖。
// Cloudflare Workers Builds 是浅克隆，通常拿不到历史标签，
// 因此会回退到 package.json 的 version（发布新版本时需同步修改）。
function getGitVersion(): string {
  if (process.env.GITHUB_REF_TYPE === 'tag') {
    const tag = readEnv('GITHUB_REF_NAME');
    if (tag) {
      return tag;
    }
  }

  try {
    const described = execSync('git describe --tags --abbrev=0', {
      cwd: projectRoot,
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim();
    if (described) {
      return described;
    }
  }
  catch {
    // 无 git 环境或浅克隆中没有可用标签，继续回退。
  }

  const packageVersion = getPackageVersion();
  if (packageVersion) {
    return packageVersion;
  }

  const sha = readEnv('WORKERS_CI_COMMIT_SHA', 'GITHUB_SHA', 'CF_PAGES_COMMIT_SHA', 'CI_COMMIT_SHA');
  return sha ? sha.slice(0, 7) : 'unknown';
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