/** IP 归属地查询接口，支持通过 ?ip= 指定 IPv4 / IPv6，留空返回当前访问 IP。 */
export const IP_QUERY_ENDPOINT = 'https://ip.zengwu.com.cn';

export interface IpQueryRaw {
  result?: number
  msg?: string
  query?: string
  country?: string
  province?: string
  city?: string
  district?: string
  isp?: string
  [key: string]: unknown
}

export interface IpQueryResult {
  result: number
  msg: string
  query: string
  country: string
  province: string
  city: string
  district: string
  isp: string
  raw: IpQueryRaw
}

export type IpQueryErrorKind = 'network' | 'http' | 'invalid';

export class IpQueryError extends Error {
  readonly kind: IpQueryErrorKind;
  readonly status?: number;

  constructor(kind: IpQueryErrorKind, message: string, status?: number) {
    super(message);
    this.name = 'IpQueryError';
    this.kind = kind;
    this.status = status;
  }
}

function toText(value: unknown): string {
  if (typeof value === 'string') {
    return value;
  }
  return value == null ? '' : String(value);
}

/** 留空时查询当前访问 IP，否则带上 ?ip= 参数。 */
export function buildIpQueryUrl(ip?: string): string {
  const url = new URL(IP_QUERY_ENDPOINT);
  const trimmed = ip?.trim();
  if (trimmed) {
    url.searchParams.set('ip', trimmed);
  }
  return url.toString();
}

export async function queryIp(ip?: string, signal?: AbortSignal): Promise<IpQueryResult> {
  let response: Response;
  try {
    response = await fetch(buildIpQueryUrl(ip), {
      headers: { Accept: 'application/json' },
      credentials: 'omit',
      cache: 'no-store',
      signal,
    });
  }
  catch (error) {
    if (signal?.aborted) {
      throw error;
    }
    throw new IpQueryError('network', error instanceof Error ? error.message : String(error));
  }

  if (!response.ok) {
    throw new IpQueryError('http', `HTTP ${response.status}`, response.status);
  }

  let data: unknown;
  try {
    data = JSON.parse(await response.text());
  }
  catch {
    throw new IpQueryError('invalid', 'Invalid JSON response');
  }

  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    throw new IpQueryError('invalid', 'Unexpected response shape');
  }

  const raw = data as IpQueryRaw;
  return {
    result: typeof raw.result === 'number' ? raw.result : -1,
    msg: toText(raw.msg),
    query: toText(raw.query),
    country: toText(raw.country),
    province: toText(raw.province),
    city: toText(raw.city),
    district: toText(raw.district),
    isp: toText(raw.isp),
    raw,
  };
}