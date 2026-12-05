export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';
export type HttpBodyMode = 'none' | 'json' | 'text' | 'form';
export type HttpAuthType = 'none' | 'bearer' | 'basic';

export interface KeyValueRow {
  id: string
  enabled: boolean
  key: string
  value: string
}

export interface HttpAuthConfig {
  type: HttpAuthType
  token: string
  username: string
  password: string
}

export interface HttpRequestConfig {
  method: HttpMethod
  url: string
  params: KeyValueRow[]
  headers: KeyValueRow[]
  bodyMode: HttpBodyMode
  body: string
  form: KeyValueRow[]
  auth: HttpAuthConfig
}

export interface HttpHeaderEntry {
  name: string
  value: string
}

export interface HttpResponseData {
  status: number
  statusText: string
  ok: boolean
  durationMs: number
  size: number
  headers: HttpHeaderEntry[]
  body: string
  contentType: string
  /** 是否经过内置 / 自建代理转发（false 表示浏览器直连） */
  viaProxy?: boolean
}

export const httpMethods: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];

let rowCounter = 0;

export function createKeyValueRow(partial: Partial<Omit<KeyValueRow, 'id'>> = {}): KeyValueRow {
  rowCounter += 1;
  return {
    id: `kv-${rowCounter}-${Math.random().toString(36).slice(2, 7)}`,
    enabled: true,
    key: '',
    value: '',
    ...partial,
  };
}

/** 补全协议并校验地址，只允许 http / https。 */
export function normalizeRequestUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Error('EMPTY_URL');
  }

  const candidate = /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let url: URL;
  try {
    url = new URL(candidate);
  }
  catch {
    throw new Error('INVALID_URL');
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('INVALID_URL');
  }

  return url.toString();
}

export function buildRequestUrl(input: string, params: KeyValueRow[]): string {
  const url = new URL(normalizeRequestUrl(input));
  for (const param of params) {
    if (param.enabled && param.key.trim()) {
      url.searchParams.append(param.key, param.value);
    }
  }
  return url.toString();
}

function hasHeader(headers: Record<string, string>, name: string): boolean {
  const target = name.toLowerCase();
  return Object.keys(headers).some(key => key.toLowerCase() === target);
}

function toBase64(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function buildHeaders(config: HttpRequestConfig): Record<string, string> {
  const headers: Record<string, string> = {};

  for (const header of config.headers) {
    if (header.enabled && header.key.trim()) {
      headers[header.key.trim()] = header.value;
    }
  }

  if (config.auth.type === 'bearer' && config.auth.token.trim() && !hasHeader(headers, 'authorization')) {
    headers.Authorization = `Bearer ${config.auth.token.trim()}`;
  }

  if (config.auth.type === 'basic' && (config.auth.username || config.auth.password) && !hasHeader(headers, 'authorization')) {
    headers.Authorization = `Basic ${toBase64(`${config.auth.username}:${config.auth.password}`)}`;
  }

  return headers;
}

export interface HttpRequestParts {
  url: string
  headers: Record<string, string>
  body: string | undefined
}

export function buildRequestParts(config: HttpRequestConfig): HttpRequestParts {
  const url = buildRequestUrl(config.url, config.params);
  const headers = buildHeaders(config);
  let body: string | undefined;

  if (config.method !== 'GET' && config.method !== 'HEAD') {
    if (config.bodyMode === 'json') {
      body = config.body;
      if (body && !hasHeader(headers, 'content-type')) {
        headers['Content-Type'] = 'application/json';
      }
    }
    else if (config.bodyMode === 'text') {
      body = config.body;
      if (body && !hasHeader(headers, 'content-type')) {
        headers['Content-Type'] = 'text/plain;charset=UTF-8';
      }
    }
    else if (config.bodyMode === 'form') {
      const searchParams = new URLSearchParams();
      for (const entry of config.form) {
        if (entry.enabled && entry.key.trim()) {
          searchParams.append(entry.key, entry.value);
        }
      }

      body = searchParams.toString();
      if (body && !hasHeader(headers, 'content-type')) {
        headers['Content-Type'] = 'application/x-www-form-urlencoded;charset=UTF-8';
      }
    }
  }

  return { url, headers, body };
}

export type HttpRequestErrorKind = 'cors' | 'proxy' | 'network';

export class HttpRequestError extends Error {
  readonly kind: HttpRequestErrorKind;

  constructor(kind: HttpRequestErrorKind, message?: string) {
    super(message ?? kind);
    this.name = 'HttpRequestError';
    this.kind = kind;
  }
}

export interface HttpProxyOptions {
  url: string
  token?: string
  /** 代理不可用时是否回退为浏览器直连（内置相对路径代理默认允许） */
  fallback?: boolean
}

// 代理函数会在响应里带上这个标记；缺失说明命中的不是代理（例如纯静态托管的 404 / SPA 页面）。
const PROXY_MARKER_HEADER = 'x-ztools-proxy';

async function toResponseData(response: Response, startedAt: number, viaProxy: boolean): Promise<HttpResponseData> {
  const text = await response.text();
  const durationMs = Math.round(performance.now() - startedAt);
  const responseHeaders = [...response.headers.entries()].map(([name, value]) => ({ name, value }));
  const contentType = response.headers.get('content-type') ?? '';

  return {
    status: response.status,
    statusText: response.statusText,
    ok: response.ok,
    durationMs,
    size: new TextEncoder().encode(text).length,
    headers: responseHeaders,
    body: text,
    contentType,
    viaProxy,
  };
}

async function sendViaProxy(
  proxy: HttpProxyOptions,
  targetUrl: string,
  config: HttpRequestConfig,
  headers: Record<string, string>,
  body: string | undefined,
  signal?: AbortSignal,
): Promise<HttpResponseData | null> {
  // 代理模式统一用 POST 把原始请求交给代理，目标方法放在自定义头里，
  // 这样目标方法即使是 OPTIONS 也不会和代理自己的 CORS 预检混淆。
  const requestHeaders: Record<string, string> = { ...headers };
  requestHeaders['X-Proxy-Target'] = targetUrl;
  requestHeaders['X-Proxy-Method'] = config.method;

  if (proxy.token) {
    requestHeaders['X-Proxy-Token'] = proxy.token;
  }

  const startedAt = performance.now();
  const response = await fetch(proxy.url, {
    method: 'POST',
    headers: requestHeaders,
    body,
    signal,
    redirect: 'follow',
    credentials: 'omit',
  });

  if (response.headers.get(PROXY_MARKER_HEADER) !== '1') {
    await response.body?.cancel();
    return null;
  }

  return toResponseData(response, startedAt, true);
}

async function sendDirect(
  targetUrl: string,
  config: HttpRequestConfig,
  headers: Record<string, string>,
  body: string | undefined,
  signal?: AbortSignal,
): Promise<HttpResponseData> {
  const startedAt = performance.now();
  const response = await fetch(targetUrl, {
    method: config.method,
    headers,
    body,
    signal,
    redirect: 'follow',
    credentials: 'same-origin',
  });

  return toResponseData(response, startedAt, false);
}

export async function sendHttpRequest(
  config: HttpRequestConfig,
  signal?: AbortSignal,
  proxy?: HttpProxyOptions,
): Promise<HttpResponseData> {
  const { url, headers, body } = buildRequestParts(config);

  if (proxy?.url) {
    try {
      const proxied = await sendViaProxy(proxy, url, config, headers, body, signal);
      if (proxied) {
        return proxied;
      }
      // 命中的不是代理（纯静态托管的 404 / SPA 页面等）。
      if (!proxy.fallback) {
        throw new HttpRequestError('proxy', 'Proxy endpoint did not respond with the proxy marker.');
      }
    }
    catch (error) {
      if (signal?.aborted) {
        throw error;
      }
      if (!proxy.fallback) {
        throw error instanceof HttpRequestError
          ? error
          : new HttpRequestError('proxy', error instanceof Error ? error.message : String(error));
      }
      // 内置代理不可用（例如纯静态部署、pnpm dev）时回退为浏览器直连。
    }
  }

  try {
    return await sendDirect(url, config, headers, body, signal);
  }
  catch (error) {
    if (signal?.aborted) {
      throw error;
    }
    if (error instanceof TypeError) {
      throw new HttpRequestError('cors', error.message);
    }
    throw new HttpRequestError('network', error instanceof Error ? error.message : String(error));
  }
}

export function tryFormatJson(text: string): string | null {
  const trimmed = text.trim();
  if (!trimmed) {
    return null;
  }

  try {
    return JSON.stringify(JSON.parse(trimmed), null, 2);
  }
  catch {
    return null;
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function buildCurlCommand(config: HttpRequestConfig): string {
  const { url, headers, body } = buildRequestParts(config);
  const parts = [`curl --request ${config.method}`, quoteShell(url)];

  for (const [name, value] of Object.entries(headers)) {
    parts.push(`--header ${quoteShell(`${name}: ${value}`)}`);
  }

  if (body !== undefined) {
    parts.push(`--data-raw ${quoteShell(body)}`);
  }

  return parts.join(' \\\n  ');
}

function quoteShell(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`;
}