import type { ProxyEnv } from './server/http-proxy';
import { handleHttpProxy } from './server/http-proxy';

const PROXY_PATH = '/api/http-proxy';

interface AssetsBinding {
  fetch: (request: Request) => Promise<Response>
}

type EsaEnv = ProxyEnv & { Assets?: AssetsBinding };

/**
 * 阿里云 ESA 函数和 Pages 入口（esa.jsonc 的 entry 指向本文件）。
 *
 * - 代理逻辑与 Cloudflare Pages Function 共用 src/server/http-proxy.ts。
 * - ESA 文档中 env 既可能是 fetch 的第三个参数，也可能是第二个参数，这里兼容两种写法。
 * - 非代理请求交回静态资源；导航请求和静态文件本身由 Pages 直接处理。
 */
export default {
  async fetch(request: Request, contextOrEnv?: unknown, maybeEnv?: unknown): Promise<Response> {
    const env = {
      ...((contextOrEnv as ProxyEnv | undefined) ?? {}),
      ...((maybeEnv as ProxyEnv | undefined) ?? {}),
    } as EsaEnv;

    const { pathname } = new URL(request.url);
    if (pathname === PROXY_PATH || pathname === `${PROXY_PATH}/`) {
      return handleHttpProxy(request, env);
    }

    // 兜底：把仍进入函数的 GET/HEAD 请求交回静态资源模块。
    if (env.Assets && (request.method === 'GET' || request.method === 'HEAD')) {
      return env.Assets.fetch(request);
    }

    return new Response('Not Found', { status: 404 });
  },
};