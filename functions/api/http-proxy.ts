import type { ProxyEnv } from '../../src/server/http-proxy';
import { handleHttpProxy } from '../../src/server/http-proxy';

interface PagesContext {
  request: Request
  env: ProxyEnv
}

/**
 * Cloudflare Pages Functions 入口：/api/http-proxy
 *
 * 实际逻辑在 src/server/http-proxy.ts，和 ESA 边缘函数共用同一份核心。
 */
export function onRequest(context: PagesContext): Promise<Response> {
  return handleHttpProxy(context.request, context.env);
}