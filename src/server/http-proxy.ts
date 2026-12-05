/**
 * HTTP 接口测试的自建代理核心（平台无关，只依赖 Web 标准 API）。
 *
 * 同一份逻辑同时供 Cloudflare Pages Functions 与阿里云 ESA 边缘函数使用：
 *   - Cloudflare: functions/api/http-proxy.ts 调用 handleHttpProxy(request, env)
 *   - ESA:        src/esa-entry.ts 的 default.fetch 调用 handleHttpProxy(request, env)
 *
 * 前端统一用 POST 调用本函数，并通过请求头传递原始请求：
 *   X-Proxy-Target: 目标 URL
 *   X-Proxy-Method: 目标 HTTP 方法
 *   X-Proxy-Token:  可选的访问令牌（服务端配置 HTTP_PROXY_TOKEN 时必填）
 *
 * 响应会带 X-ZTools-Proxy: 1，前端据此判断代理是否真正生效；
 * 缺失该头时说明当前部署没有函数后端，前端会自动回退为浏览器直连。
 *
 * 环境变量（Cloudflare Pages 环境变量 / ESA 函数变量）：
 *   HTTP_PROXY_TOKEN                 可选，设置后要求前端携带相同令牌
 *   HTTP_PROXY_ALLOWED_ORIGINS       可选，逗号分隔的允许来源；缺省仅允许同源
 *   HTTP_PROXY_ALLOWED_HOSTS         可选，逗号分隔的目标域名白名单，支持 *.example.com
 *   HTTP_PROXY_TIMEOUT_MS            可选，上游超时，默认 8000（ESA 网关等待上限 10 秒）
 *   HTTP_PROXY_MAX_REDIRECTS         可选，最多跟随的重定向次数，默认 2（ESA 单次最多 4 个子请求）
 *   HTTP_PROXY_MAX_BODY_BYTES        可选，请求体上限，默认 2 MiB
 *   HTTP_PROXY_MAX_RESPONSE_BYTES    可选，响应体上限，默认 10 MiB
 */

export interface ProxyEnv {
  HTTP_PROXY_TOKEN?: string
  HTTP_PROXY_ALLOWED_ORIGINS?: string
  HTTP_PROXY_ALLOWED_HOSTS?: string
  HTTP_PROXY_TIMEOUT_MS?: string
  HTTP_PROXY_MAX_REDIRECTS?: string
  HTTP_PROXY_MAX_BODY_BYTES?: string
  HTTP_PROXY_MAX_RESPONSE_BYTES?: string
}

class ProxyError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = 'ProxyError';
  }
}

const PROXY_MARKER_HEADER = 'X-ZTools-Proxy';
const ALLOWED_METHODS = new Set(['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']);
const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);
const DEFAULT_TIMEOUT_MS = 8_000;
const DEFAULT_MAX_REDIRECTS = 2;

const REQUEST_STRIP_HEADERS = new Set([
  'accept-encoding',
  'connection',
  'content-encoding',
  'content-length',
  'cookie',
  'host',
  'keep-alive',
  'origin',
  'proxy-authenticate',
  'proxy-authorization',
  'referer',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
  'x-proxy-method',
  'x-proxy-target',
  'x-proxy-token',
]);

const RESPONSE_STRIP_HEADERS = new Set([
  'connection',
  'content-encoding',
  'content-length',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'set-cookie',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
  'x-ztools-proxy',
]);

function splitList(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);
}

function normalizeHost(hostname: string): string {
  return hostname.toLowerCase().replace(/^\[/, '').replace(/\]$/, '').replace(/\.$/, '');
}

function isPrivateIpv4(host: string): boolean {
  const match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!match) {
    return false;
  }

  const parts = match.slice(1).map(Number);
  if (parts.some(part => part < 0 || part > 255)) {
    return true;
  }

  const a = parts[0] ?? 0;
  const b = parts[1] ?? 0;

  return a === 0
    || a === 10
    || a === 127
    || (a === 100 && b >= 64 && b <= 127)
    || (a === 169 && b === 254)
    || (a === 172 && b >= 16 && b <= 31)
    || (a === 192 && b === 0)
    || (a === 192 && b === 168)
    || (a === 198 && (b === 18 || b === 19))
    || a >= 224;
}

function isBlockedHostname(hostname: string): boolean {
  const host = normalizeHost(hostname);
  if (!host) {
    return true;
  }

  if (
    host === 'localhost'
    || host.endsWith('.localhost')
    || host.endsWith('.local')
    || host.endsWith('.internal')
    || host.endsWith('.home.arpa')
  ) {
    return true;
  }

  if (host === '0.0.0.0' || host === '::' || host === '::1') {
    return true;
  }

  if (isPrivateIpv4(host)) {
    return true;
  }

  if (host.includes(':')) {
    return host.startsWith('::ffff:')
      || host.startsWith('fe80:')
      || host.startsWith('fc')
      || host.startsWith('fd');
  }

  return false;
}

function isHostAllowed(hostname: string, patterns: string[]): boolean {
  if (patterns.length === 0) {
    return true;
  }

  const host = normalizeHost(hostname);
  return patterns.some((pattern) => {
    const normalized = pattern.toLowerCase().trim();
    if (normalized === '*') {
      return true;
    }

    const base = normalized.replace(/^\*\./, '').replace(/^\./, '');
    return base.length > 0 && (host === base || host.endsWith(`.${base}`));
  });
}

function parseTarget(raw: string | null, env: ProxyEnv): URL {
  if (!raw) {
    throw new ProxyError(400, 'Missing X-Proxy-Target header.');
  }

  let url: URL;
  try {
    url = new URL(raw);
  }
  catch {
    throw new ProxyError(400, 'Invalid target URL.');
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new ProxyError(400, 'Only http and https targets are allowed.');
  }

  if (url.username || url.password) {
    throw new ProxyError(400, 'Targets with embedded credentials are not allowed.');
  }

  if (isBlockedHostname(url.hostname)) {
    throw new ProxyError(403, 'Target host is blocked.');
  }

  if (!isHostAllowed(url.hostname, splitList(env.HTTP_PROXY_ALLOWED_HOSTS))) {
    throw new ProxyError(403, 'Target host is not in the allowlist.');
  }

  return url;
}

function resolveAllowedOrigin(request: Request, env: ProxyEnv): string | null {
  const requestOrigin = new URL(request.url).origin;
  const origin = request.headers.get('Origin');

  if (!origin || origin === requestOrigin) {
    return requestOrigin;
  }

  const allowed = splitList(env.HTTP_PROXY_ALLOWED_ORIGINS);
  if (allowed.includes('*') || allowed.includes(origin)) {
    return origin;
  }

  return null;
}

function buildCorsHeaders(request: Request, origin: string): Headers {
  const headers = new Headers();
  headers.set('Access-Control-Allow-Origin', origin);
  headers.set('Vary', 'Origin');
  headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS');
  headers.set(
    'Access-Control-Allow-Headers',
    request.headers.get('Access-Control-Request-Headers')
      || 'Authorization, Content-Type, X-Proxy-Target, X-Proxy-Method, X-Proxy-Token',
  );
  headers.set('Access-Control-Max-Age', '86400');
  headers.set('Access-Control-Expose-Headers', '*');
  headers.set('Cache-Control', 'no-store');
  return headers;
}

function jsonError(status: number, message: string, cors?: Headers): Response {
  const headers = new Headers(cors);
  headers.set('Content-Type', 'application/json; charset=utf-8');
  headers.set('Cache-Control', 'no-store');
  headers.set(PROXY_MARKER_HEADER, '1');
  return new Response(JSON.stringify({ error: message }), { status, headers });
}

function safeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) {
    return false;
  }

  let result = 0;
  for (let index = 0; index < left.length; index += 1) {
    result |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return result === 0;
}

function readInt(value: string | undefined, fallback: number, min: number, max: number): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, Math.floor(parsed)));
}

interface BodyReadResult {
  body?: ArrayBuffer
  tooLarge?: boolean
}

async function readRequestBody(request: Request, limit: number): Promise<BodyReadResult> {
  const declaredLength = Number(request.headers.get('Content-Length') ?? '0');
  if (Number.isFinite(declaredLength) && declaredLength > limit) {
    return { tooLarge: true };
  }

  if (!request.body) {
    return {};
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }
      if (!value) {
        continue;
      }

      total += value.byteLength;
      if (total > limit) {
        await reader.cancel();
        return { tooLarge: true };
      }
      chunks.push(value);
    }
  }
  finally {
    reader.releaseLock();
  }

  const body = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return { body: body.buffer };
}

function buildForwardHeaders(request: Request): Headers {
  const headers = new Headers();

  for (const [name, value] of request.headers) {
    const lower = name.toLowerCase();
    if (
      REQUEST_STRIP_HEADERS.has(lower)
      || lower.startsWith('sec-')
      || lower.startsWith('cf-')
      || lower.startsWith('x-forwarded-')
      || lower.startsWith('x-proxy-')
    ) {
      continue;
    }

    headers.set(name, value);
  }

  return headers;
}

function buildResponseHeaders(response: Response): Headers {
  const headers = new Headers();

  for (const [name, value] of response.headers) {
    const lower = name.toLowerCase();
    if (
      RESPONSE_STRIP_HEADERS.has(lower)
      || lower.startsWith('access-control-')
      || lower.startsWith('cf-')
    ) {
      continue;
    }

    headers.set(name, value);
  }

  return headers;
}

function describeError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

interface UpstreamResult {
  response: Response
  dispose: () => void
}

async function requestUpstream(
  target: URL,
  method: string,
  headers: Headers,
  body: ArrayBuffer | undefined,
  env: ProxyEnv,
  maxRedirects: number,
): Promise<UpstreamResult> {
  const timeoutMs = readInt(env.HTTP_PROXY_TIMEOUT_MS, DEFAULT_TIMEOUT_MS, 1_000, 120_000);
  // ESA 运行时的 RuntimeAPI 未声明 AbortController，这里做特性检测：
  // 有就用它中止上游请求，没有就只靠 Promise.race 超时，保证两个平台都能运行。
  const controller = typeof AbortController === 'function' ? new AbortController() : undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller?.abort();
      reject(new ProxyError(504, `Upstream request timed out after ${timeoutMs} ms.`));
    }, timeoutMs);
  });

  const clearTimer = () => {
    if (timer !== undefined) {
      clearTimeout(timer);
      timer = undefined;
    }
  };

  let currentUrl = target;
  let currentMethod = method;
  let currentBody = body;

  try {
    for (let hop = 0; hop <= maxRedirects; hop += 1) {
      let response: Response;
      try {
        const init: RequestInit = {
          method: currentMethod,
          headers,
          body: currentMethod === 'GET' || currentMethod === 'HEAD' ? undefined : currentBody,
          redirect: 'manual',
        };
        if (controller) {
          init.signal = controller.signal;
        }

        response = await Promise.race([fetch(currentUrl.toString(), init), timeoutPromise]);
      }
      catch (error) {
        if (error instanceof ProxyError) {
          throw error;
        }
        if (controller?.signal.aborted) {
          throw new ProxyError(504, `Upstream request timed out after ${timeoutMs} ms.`);
        }
        throw new ProxyError(502, `Upstream request failed: ${describeError(error)}`);
      }

      if (!REDIRECT_STATUSES.has(response.status)) {
        return {
          response,
          dispose: clearTimer,
        };
      }

      const location = response.headers.get('Location');
      if (!location) {
        return {
          response,
          dispose: clearTimer,
        };
      }

      if (hop === maxRedirects) {
        await response.body?.cancel();
        throw new ProxyError(502, 'Too many upstream redirects.');
      }

      const nextUrl = parseTarget(new URL(location, currentUrl).toString(), env);

      if (response.status === 303) {
        currentMethod = currentMethod === 'HEAD' ? 'HEAD' : 'GET';
        currentBody = undefined;
        headers.delete('Content-Type');
      }
      else if ((response.status === 301 || response.status === 302) && currentMethod === 'POST') {
        currentMethod = 'GET';
        currentBody = undefined;
        headers.delete('Content-Type');
      }

      await response.body?.cancel();
      currentUrl = nextUrl;
    }

    throw new ProxyError(502, 'Too many upstream redirects.');
  }
  catch (error) {
    clearTimer();
    throw error;
  }
}

async function buildProxyResponse(upstream: Response, cors: Headers, maxBytes: number): Promise<Response> {
  const declaredLength = Number(upstream.headers.get('Content-Length') ?? '0');
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    await upstream.body?.cancel();
    throw new ProxyError(502, `Upstream response exceeds ${maxBytes} bytes.`);
  }

  const headers = buildResponseHeaders(upstream);
  cors.forEach((value, name) => headers.set(name, value));

  if (upstream.status === 204 || upstream.status === 205 || upstream.status === 304) {
    return new Response(null, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers,
    });
  }

  const buffer = await upstream.arrayBuffer();
  if (buffer.byteLength > maxBytes) {
    throw new ProxyError(502, `Upstream response exceeds ${maxBytes} bytes.`);
  }

  return new Response(buffer, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers,
  });
}

export async function handleHttpProxy(request: Request, env: ProxyEnv = {}): Promise<Response> {
  const response = await processRequest(request, env);

  // 标记响应确实来自代理：前端据此判断代理是否生效，
  // 在纯静态部署（无函数后端）时自动回退为浏览器直连。
  try {
    response.headers.set(PROXY_MARKER_HEADER, '1');
  }
  catch {
    // 某些运行时返回的 Response 头不可变，忽略即可。
  }

  return response;
}

async function processRequest(request: Request, env: ProxyEnv): Promise<Response> {
  const allowedOrigin = resolveAllowedOrigin(request, env);
  if (!allowedOrigin) {
    return jsonError(403, 'Origin is not allowed.');
  }

  const cors = buildCorsHeaders(request, allowedOrigin);

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: cors });
  }

  const expectedToken = (env.HTTP_PROXY_TOKEN ?? '').trim();
  if (expectedToken && !safeEqual(request.headers.get('X-Proxy-Token') ?? '', expectedToken)) {
    return jsonError(401, 'Invalid proxy token.', cors);
  }

  try {
    const target = parseTarget(request.headers.get('X-Proxy-Target'), env);
    const targetMethod = (request.headers.get('X-Proxy-Method') ?? request.method).toUpperCase();

    if (!ALLOWED_METHODS.has(targetMethod)) {
      throw new ProxyError(405, `Method ${targetMethod} is not allowed.`);
    }

    const maxBodyBytes = readInt(env.HTTP_PROXY_MAX_BODY_BYTES, 2 * 1024 * 1024, 1024, 10 * 1024 * 1024);
    const maxResponseBytes = readInt(env.HTTP_PROXY_MAX_RESPONSE_BYTES, 10 * 1024 * 1024, 1024, 25 * 1024 * 1024);
    const maxRedirects = readInt(env.HTTP_PROXY_MAX_REDIRECTS, DEFAULT_MAX_REDIRECTS, 0, 10);
    const headers = buildForwardHeaders(request);

    let body: ArrayBuffer | undefined;
    if (targetMethod === 'GET' || targetMethod === 'HEAD') {
      headers.delete('Content-Type');
      headers.delete('Content-Length');
    }
    else {
      const bodyResult = await readRequestBody(request, maxBodyBytes);
      if (bodyResult.tooLarge) {
        throw new ProxyError(413, `Request body exceeds ${maxBodyBytes} bytes.`);
      }
      body = bodyResult.body;
    }

    const upstream = await requestUpstream(target, targetMethod, headers, body, env, maxRedirects);
    try {
      return await buildProxyResponse(upstream.response, cors, maxResponseBytes);
    }
    finally {
      upstream.dispose();
    }
  }
  catch (error) {
    if (error instanceof ProxyError) {
      return jsonError(error.status, error.message, cors);
    }
    return jsonError(502, `Proxy request failed: ${describeError(error)}`, cors);
  }
}