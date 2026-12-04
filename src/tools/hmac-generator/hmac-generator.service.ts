import CryptoJS from 'crypto-js';
import type { lib } from 'crypto-js';
import { textToBytes } from '@/utils/text-charset';

export type HmacInputFormat = 'String' | 'Hex' | 'Base64';
export type HmacCharset = 'UTF-8' | 'GBK' | 'ISO-8859-1';
export type HmacAlgorithm = 'MD5' | 'SHA1' | 'SHA256' | 'SHA384' | 'SHA512';

export interface HmacOptions {
  content: string
  contentFormat: HmacInputFormat
  charset: HmacCharset
  algorithm: HmacAlgorithm
  key: string
  keyFormat: HmacInputFormat
}

export interface HmacResult {
  hex: string
  base64: string
}

export const emptyHmacResult: HmacResult = { hex: '', base64: '' };

const hashers = {
  MD5: CryptoJS.HmacMD5,
  SHA1: CryptoJS.HmacSHA1,
  SHA256: CryptoJS.HmacSHA256,
  SHA384: CryptoJS.HmacSHA384,
  SHA512: CryptoJS.HmacSHA512,
} as const;

export function isHex(value: string): boolean {
  return /^([0-9a-fA-F]{2})*$/.test(value.trim());
}

export function isBase64(value: string): boolean {
  return /^([A-Za-z0-9+/]{4})*([A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(value.trim());
}

function bytesToWordArray(bytes: number[]): lib.WordArray {
  const words: number[] = [];

  for (let i = 0; i < bytes.length; i++) {
    words[i >>> 2] |= bytes[i] << (24 - (i % 4) * 8);
  }

  return CryptoJS.lib.WordArray.create(words, bytes.length);
}

/**
 * 按选定的格式（与字符集）把字符串转成 crypto-js 的 WordArray。
 * 只有 String 格式需要字符集：UTF-8 / GBK 走共享编码工具，ISO-8859-1 用 Latin1。
 */
export function toWordArray(value: string, format: HmacInputFormat, charset: HmacCharset): lib.WordArray {
  if (format === 'Hex') {
    return CryptoJS.enc.Hex.parse(value.trim());
  }

  if (format === 'Base64') {
    return CryptoJS.enc.Base64.parse(value.trim());
  }

  if (charset === 'ISO-8859-1') {
    return CryptoJS.enc.Latin1.parse(value);
  }

  return bytesToWordArray(textToBytes(value, charset));
}

export function generateHmac({ content, contentFormat, charset, algorithm, key, keyFormat }: HmacOptions): HmacResult {
  const message = toWordArray(content, contentFormat, charset);
  const secret = toWordArray(key, keyFormat, charset);
  const digest = hashers[algorithm](message, secret);

  return {
    hex: digest.toString(CryptoJS.enc.Hex),
    base64: digest.toString(CryptoJS.enc.Base64),
  };
}

/** 随机密钥：默认 16 字节的十六进制字符串 */
export function randomHexKey(byteLength = 16): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);

  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}
