import CryptoJS from 'crypto-js';

export type TotpAlgorithm = 'SHA1' | 'SHA256' | 'SHA512';

export interface TotpOptions {
  secret: string
  digits: number
  period: number
  algorithm: TotpAlgorithm
}

export interface VerifyTotpOptions extends TotpOptions {
  token: string
  counter: number
  window?: number
}

export interface OtpUriOptions extends TotpOptions {
  issuer: string
  account: string
}

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const COUNTER_HEX_LENGTH = 16;
const TRUNCATE_OFFSET_MASK = 0xf;
const TRUNCATE_SIGN_MASK = 0x7fffffff;

/** 每种算法对应的 HMAC，返回十六进制摘要（RFC 6238 的 HMAC(K, C)） */
const hmacHex: Record<TotpAlgorithm, (messageHex: string, keyHex: string) => string> = {
  SHA1: (messageHex, keyHex) =>
    CryptoJS.HmacSHA1(CryptoJS.enc.Hex.parse(messageHex), CryptoJS.enc.Hex.parse(keyHex)).toString(CryptoJS.enc.Hex),
  SHA256: (messageHex, keyHex) =>
    CryptoJS.HmacSHA256(CryptoJS.enc.Hex.parse(messageHex), CryptoJS.enc.Hex.parse(keyHex)).toString(CryptoJS.enc.Hex),
  SHA512: (messageHex, keyHex) =>
    CryptoJS.HmacSHA512(CryptoJS.enc.Hex.parse(messageHex), CryptoJS.enc.Hex.parse(keyHex)).toString(CryptoJS.enc.Hex),
};

/** 去掉空格、连字符与补位等号，统一成大写（Base32 大小写不敏感） */
export function normalizeBase32(secret: string): string {
  return secret.toUpperCase().replace(/[\s-]/g, '').replace(/=/g, '');
}

export function isBase32(secret: string): boolean {
  const normalized = normalizeBase32(secret);

  return normalized !== '' && [...normalized].every(char => BASE32_ALPHABET.includes(char));
}

export function base32ToHex(secret: string): string {
  const normalized = normalizeBase32(secret);

  if (normalized === '') {
    throw new Error('The secret is empty');
  }

  const chars = [...normalized];
  if (chars.some(char => !BASE32_ALPHABET.includes(char))) {
    throw new Error('The secret is not a valid base32 string');
  }

  const bits = chars.map(char => BASE32_ALPHABET.indexOf(char).toString(2).padStart(5, '0')).join('');

  return (bits.match(/.{1,8}/g) ?? [])
    .map(chunk => Number.parseInt(chunk, 2).toString(16).padStart(2, '0'))
    .join('');
}

/** counter = 当前 Unix 秒 / 周期 */
export function getCounter(now: number, period: number): number {
  return Math.floor(now / 1000 / period);
}

/** 本周期剩余秒数 */
export function getRemainingSeconds(now: number, period: number): number {
  return period - (Math.floor(now / 1000) % period);
}

export function counterToHex(counter: number): string {
  return counter.toString(16).padStart(COUNTER_HEX_LENGTH, '0');
}

export function generateTotp({ secret, digits, period, algorithm, counter }: TotpOptions & { counter: number }): string {
  const digest = hmacHex[algorithm](counterToHex(counter), base32ToHex(secret));
  const bytes = (digest.match(/.{1,2}/g) ?? []).map(byte => Number.parseInt(byte, 16));

  // 动态截断：以最后一个低 4 位作为偏移，取 4 字节去掉符号位后对 10^digits 取模
  const offset = bytes[bytes.length - 1] & TRUNCATE_OFFSET_MASK;
  const value
    = ((bytes[offset] & 0x7f) << 24)
      | ((bytes[offset + 1] & 0xff) << 16)
      | ((bytes[offset + 2] & 0xff) << 8)
      | (bytes[offset + 3] & 0xff);

  return String(value % 10 ** digits).padStart(digits, '0');
}

/** 校验：默认放宽 ±1 个周期，容忍客户端与服务器的时钟偏差 */
export function verifyTotp({ token, counter, window = 1, ...options }: VerifyTotpOptions): boolean {
  for (let i = counter - window; i <= counter + window; i++) {
    if (generateTotp({ ...options, counter: i }) === token) {
      return true;
    }
  }

  return false;
}

/** 随机 Base32 密钥：10 字节 = 80 bit = 16 个 Base32 字符，无取模偏差 */
export function generateBase32Secret(): string {
  const bytes = new Uint8Array(10);
  crypto.getRandomValues(bytes);

  const bits = Array.from(bytes, byte => byte.toString(2).padStart(8, '0')).join('');

  return (bits.match(/.{1,5}/g) ?? [])
    .map(chunk => BASE32_ALPHABET[Number.parseInt(chunk, 2)])
    .join('');
}

export function buildOtpAuthUri({ secret, issuer, account, algorithm, digits, period }: OtpUriOptions): string {
  const trimmedIssuer = issuer.trim();
  const trimmedAccount = account.trim();
  const label = [trimmedIssuer, trimmedAccount].filter(Boolean).join(':') || 'TOTP';
  // 只编码各段内容，保留 issuer:account 之间的冒号，符合 Key Uri Format 惯例
  const encodedLabel = label.split(':').map(segment => encodeURIComponent(segment)).join(':');
  const params = new URLSearchParams({
    secret: normalizeBase32(secret),
    algorithm,
    digits: String(digits),
    period: String(period),
  });

  // issuer 为空时不写空参数，扫描端会直接用 label 作为账户名
  if (trimmedIssuer) {
    params.set('issuer', trimmedIssuer);
  }

  return `otpauth://totp/${encodeURIComponent(label)}?${params.toString()}`;
}
