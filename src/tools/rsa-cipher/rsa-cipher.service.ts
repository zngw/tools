import { md, pki, util } from 'node-forge';
import { bytesToText, textToBytes } from '@/utils/text-charset';

export type RsaCipherCharset = 'utf-8' | 'gbk' | 'iso-8859-1';
export type RsaCipherMode = 'normal' | 'segmented';
export type RsaCipherPadding = 'pkcs1' | 'oaep';
export type RsaCipherOutputFormat = 'base64' | 'hex';

export type RsaCipherErrorCode =
  | 'emptyKey'
  | 'emptyContent'
  | 'emptyCipher'
  | 'invalidKey'
  | 'invalidBase64'
  | 'invalidHex'
  | 'contentTooLong'
  | 'unsupportedCharset'
  | 'encryptFailed'
  | 'decryptFailed';

/** 带语言包错误码的异常：页面按 code 取多语言文案，避免把 forge 的英文报错直接丢给用户 */
export class RsaCipherError extends Error {
  code: RsaCipherErrorCode;

  constructor(code: RsaCipherErrorCode) {
    super(code);
    this.name = 'RsaCipherError';
    this.code = code;
  }
}

export interface RsaCipherParams {
  keyPem: string
  content: string
  charset: RsaCipherCharset
  mode: RsaCipherMode
  padding: RsaCipherPadding
  outputFormat: RsaCipherOutputFormat
}

// OAEP(SHA-256) 的标签摘要长度，用于计算分块上限
const OAEP_HASH_LENGTH = 32;
// PKCS#1 v1.5 加密填充固定占用 11 字节
const PKCS1_PADDING_LENGTH = 11;

/**
 * OAEP 参数：摘要用 SHA-256、MGF1 用 SHA-1，
 * 与 Java 的 RSA/ECB/OAEPWithSHA-256AndMGF1Padding 默认行为保持一致。
 */
function oaepOptions() {
  return {
    md: md.sha256.create(),
    mgf1: { md: md.sha1.create() },
  };
}

function keyByteLength(key: { n: { bitLength: () => number } }): number {
  return Math.ceil(key.n.bitLength() / 8);
}

function maxChunkLength(keyBytes: number, padding: RsaCipherPadding): number {
  return padding === 'pkcs1'
    ? keyBytes - PKCS1_PADDING_LENGTH
    : keyBytes - 2 * OAEP_HASH_LENGTH - 2;
}

/** number[] 字节 -> forge 使用的二进制字符串 */
function bytesToBinary(bytes: number[]): string {
  let result = '';
  const chunkSize = 0x8000;

  for (let i = 0; i < bytes.length; i += chunkSize) {
    result += String.fromCharCode(...bytes.slice(i, i + chunkSize));
  }

  return result;
}

/** forge 的二进制字符串 -> number[] 字节 */
function binaryToBytes(binary: string): number[] {
  return Array.from(binary, char => char.charCodeAt(0));
}

/** forge 处理的是「二进制字符串」，这里按字符集把用户文本转成字节 */
function encodeContent(content: string, charset: RsaCipherCharset): string {
  if (charset === 'utf-8') {
    return util.encodeUtf8(content);
  }

  if (charset === 'gbk') {
    return bytesToBinary(textToBytes(content, 'GBK'));
  }

  // ISO-8859-1：每个字符必须落在单字节范围内
  for (const char of content) {
    if ((char.codePointAt(0) ?? 0) > 0xff) {
      throw new RsaCipherError('unsupportedCharset');
    }
  }

  return content;
}

function decodeContent(bytes: string, charset: RsaCipherCharset): string {
  if (charset === 'utf-8') {
    return util.decodeUtf8(bytes);
  }

  if (charset === 'gbk') {
    return bytesToText(binaryToBytes(bytes), 'GBK');
  }

  return bytes;
}

function formatCipher(cipherBytes: string, outputFormat: RsaCipherOutputFormat): string {
  return outputFormat === 'hex' ? util.bytesToHex(cipherBytes) : util.encode64(cipherBytes);
}

function parseCipher(input: string, outputFormat: RsaCipherOutputFormat): string {
  const value = input.replace(/\s/g, '');
  if (!value) {
    throw new RsaCipherError(outputFormat === 'hex' ? 'invalidHex' : 'invalidBase64');
  }

  if (outputFormat === 'hex') {
    if (!/^[\da-f]+$/i.test(value) || value.length % 2 !== 0) {
      throw new RsaCipherError('invalidHex');
    }
    return util.hexToBytes(value);
  }

  if (!/^[\da-z+/]+={0,2}$/i.test(value)) {
    throw new RsaCipherError('invalidBase64');
  }
  return util.decode64(value);
}

function readPublicKey(keyPem: string): pki.rsa.PublicKey {
  try {
    return pki.publicKeyFromPem(keyPem);
  }
  catch {
    throw new RsaCipherError('invalidKey');
  }
}

function readPrivateKey(keyPem: string): pki.rsa.PrivateKey {
  try {
    return pki.privateKeyFromPem(keyPem);
  }
  catch {
    throw new RsaCipherError('invalidKey');
  }
}

function encryptBlock(publicKey: pki.rsa.PublicKey, block: string, padding: RsaCipherPadding): string {
  return padding === 'pkcs1'
    ? publicKey.encrypt(block, 'RSAES-PKCS1-V1_5')
    : publicKey.encrypt(block, 'RSA-OAEP', oaepOptions());
}

function decryptBlock(privateKey: pki.rsa.PrivateKey, block: string, padding: RsaCipherPadding): string {
  return padding === 'pkcs1'
    ? privateKey.decrypt(block, 'RSAES-PKCS1-V1_5')
    : privateKey.decrypt(block, 'RSA-OAEP', oaepOptions());
}

/** 公钥加密：正常模式一次完成，分段模式按密钥可承载的明文长度分块后拼接密文 */
export function rsaEncrypt({ keyPem, content, charset, mode, padding, outputFormat }: RsaCipherParams): string {
  const pem = keyPem.trim();
  if (!pem) {
    throw new RsaCipherError('emptyKey');
  }
  if (!content) {
    throw new RsaCipherError('emptyContent');
  }

  const publicKey = readPublicKey(pem);
  const data = encodeContent(content, charset);
  const chunkLimit = maxChunkLength(keyByteLength(publicKey), padding);
  if (chunkLimit <= 0) {
    throw new RsaCipherError('invalidKey');
  }

  if (mode === 'normal' && data.length > chunkLimit) {
    throw new RsaCipherError('contentTooLong');
  }

  try {
    let cipher = '';
    for (let offset = 0; offset < data.length; offset += chunkLimit) {
      cipher += encryptBlock(publicKey, data.slice(offset, offset + chunkLimit), padding);
    }
    return formatCipher(cipher, outputFormat);
  }
  catch (error) {
    if (error instanceof RsaCipherError) {
      throw error;
    }
    throw new RsaCipherError('encryptFailed');
  }
}

/** 私钥解密：分段模式下密文按密钥字节长度切块，逐块解密后拼接 */
export function rsaDecrypt({ keyPem, content, charset, mode, padding, outputFormat }: RsaCipherParams): string {
  const pem = keyPem.trim();
  if (!pem) {
    throw new RsaCipherError('emptyKey');
  }
  if (!content.trim()) {
    throw new RsaCipherError('emptyCipher');
  }

  const privateKey = readPrivateKey(pem);
  const cipher = parseCipher(content, outputFormat);
  const blockSize = keyByteLength(privateKey);

  try {
    let plain = '';
    for (let offset = 0; offset < cipher.length; offset += blockSize) {
      plain += decryptBlock(privateKey, cipher.slice(offset, offset + blockSize), padding);
    }
    return decodeContent(plain, charset);
  }
  catch (error) {
    if (error instanceof RsaCipherError) {
      throw error;
    }
    throw new RsaCipherError('decryptFailed');
  }
}
