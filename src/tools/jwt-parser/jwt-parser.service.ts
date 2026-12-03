import { jwtDecode } from 'jwt-decode';

export interface JwtClaimRow {
  claim: string;
  /** 展示值：对象/数组序列化为格式化 JSON，其余转成字符串 */
  value: string;
  /** 标准 claim 的含义语言包尾段（`tools.jwt-parser.claims.<key>`），非标准 claim 为 undefined（含义列留空） */
  descriptionKey?: string;
  /** 时间类 claim（exp / nbf / iat）的额外可读日期 */
  readableDate?: string;
}

export interface DecodedJwt {
  header: JwtClaimRow[];
  payload: JwtClaimRow[];
  /** 格式化后的原始 payload JSON，供复制 */
  rawPayloadJson: string;
  /** payload 中的 exp（Unix 秒），不存在时为 undefined */
  exp?: number;
}

// 标准 claim -> 含义语言包 key 的映射表（payload: iss/sub/aud/exp/nbf/iat/jti/scope；header: alg/typ）
export const CLAIM_DESCRIPTION_KEYS: Record<string, string> = {
  iss: 'iss',
  sub: 'sub',
  aud: 'aud',
  exp: 'exp',
  nbf: 'nbf',
  iat: 'iat',
  jti: 'jti',
  scope: 'scope',
  alg: 'alg',
  typ: 'typ',
};

const TIME_CLAIMS = ['exp', 'nbf', 'iat'];

/** 解析 JWT，非法 token 会抛异常（由调用方 try/catch） */
export function decodeJwt(jwt: string): DecodedJwt {
  const rawHeader = jwtDecode<Record<string, unknown>>(jwt, { header: true });
  const rawPayload = jwtDecode<Record<string, unknown>>(jwt);

  const exp = typeof rawPayload.exp === 'number' ? rawPayload.exp : undefined;

  return {
    header: toClaimRows(rawHeader),
    payload: toClaimRows(rawPayload),
    rawPayloadJson: JSON.stringify(rawPayload, null, 2),
    exp,
  };
}

function toClaimRows(record: Record<string, unknown>): JwtClaimRow[] {
  return Object.entries(record).map(([claim, value]) => ({
    claim,
    value: typeof value === 'object' && value !== null ? JSON.stringify(value, null, 2) : String(value),
    descriptionKey: CLAIM_DESCRIPTION_KEYS[claim],
    readableDate: isTimeClaim(claim, value) ? new Date(value * 1000).toLocaleString() : undefined,
  }));
}

function isTimeClaim(claim: string, value: unknown): value is number {
  return TIME_CLAIMS.includes(claim) && typeof value === 'number';
}

export type DurationUnit = 'day' | 'hour' | 'minute' | 'second';

/** 把毫秒差拆成单一最大单位（配语言包 units.<unit> 渲染「x 分钟」这类文案） */
export function splitDuration(diffMs: number): { unit: DurationUnit; n: number } {
  const totalSeconds = Math.floor(Math.abs(diffMs) / 1000);

  if (totalSeconds >= 86400) {
    return { unit: 'day', n: Math.floor(totalSeconds / 86400) };
  }

  if (totalSeconds >= 3600) {
    return { unit: 'hour', n: Math.floor(totalSeconds / 3600) };
  }

  if (totalSeconds >= 60) {
    return { unit: 'minute', n: Math.floor(totalSeconds / 60) };
  }

  return { unit: 'second', n: totalSeconds };
}
