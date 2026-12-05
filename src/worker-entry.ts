import type { ProxyEnv } from './server/http-proxy';
import { handleHttpProxy } from './server/http-proxy';

const PROXY_PATH = '/api/http-proxy';

interface AssetsBinding {
  fetch: (request: Request) => Promise<Response>
}

type WorkerEnv = ProxyEnv & { ASSETS: AssetsBinding };

/**
 * Cloudflare Workers（静态资源 + Workers Builds）入口。
 *
 * - `/api/*` 由 wrangler.toml 的 run_worker_first 先进入本函数；
 *   `/api/http-proxy` 交给双平台共享的代理核心。
 * - 其他请求交回静态资源绑定，SPA 回退由 not_found_handling 处理。
 */
export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (pathname === PROXY_PATH || pathname === `${PROXY_PATH}/`) {
      return handleHttpProxy(request, env);
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('Not Found', { status: 404 });
  },
};