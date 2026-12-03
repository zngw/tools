import { ed25519 } from '@noble/curves/ed25519.js';
import { bytesToHex, hexToBytes, utf8ToBytes } from '@noble/hashes/utils.js';

export type Ed25519ErrorCode =
  | 'emptyMessage'
  | 'emptyPrivateKey'
  | 'emptyPublicKey'
  | 'emptySignature'
  | 'invalidPrivateKey'
  | 'invalidPublicKey'
  | 'invalidSignature'
  | 'signFailed';

export class Ed25519Error extends Error {
  code: Ed25519ErrorCode;

  constructor(code: Ed25519ErrorCode) {
    super(code);
    this.name = 'Ed25519Error';
    this.code = code;
  }
}

export interface Ed25519KeyPair {
  privateKeyPem: string
  publicKeyPem: string
  privateKeyHex: string
  privateKeyBase64: string
  publicKeyHex: string
  publicKeyBase64: string
}

export interface Ed25519SignParams {
  privateKey: string
  message: string
}

export interface Ed25519VerifyParams {
  publicKey: string
  message: string
  signature: string
}

export interface Ed25519SignatureResult {
  base64: string
  hex: string
}

// Ed25519 的 PKCS#8 私钥与 SPKI 公钥 DER 头部（算法 OID 1.3.101.112）
const PRIVATE_KEY_PREFIX = '302e020100300506032b657004220420';
const PUBLIC_KEY_PREFIX = '302a300506032b6570032100';
const KEY_BYTE_LENGTH = 32;
const SIGNATURE_BYTE_LENGTH = 64;

function bytesToBinary(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return binary;
}

function bytesToBase64(bytes: Uint8Array): string {
  return btoa(bytesToBinary(bytes));
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

/** 拼 DER 后按 64 字符换行包成 PEM，不引入额外依赖 */
function bytesToPem(label: string, derHex: string): string {
  const body = bytesToBase64(hexToBytes(derHex)).replace(/(.{64})/g, '$1\n').replace(/\n+$/, '');
  return `-----BEGIN ${label}-----\n${body}\n-----END ${label}-----`;
}

function stripPem(pem: string): string {
  return pem
    .split('\n')
    .filter(line => !line.trimStart().startsWith('-----'))
    .join('')
    .replace(/\s/g, '');
}

function normalize(input: string): string {
  return input.replace(/\s/g, '');
}

/** 兼容 PEM、Hex、Base64 三种写法，统一还原成 32 字节密钥 */
function parseKey(input: string, kind: 'private' | 'public'): Uint8Array {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Ed25519Error(kind === 'private' ? 'emptyPrivateKey' : 'emptyPublicKey');
  }

  const invalidCode: Ed25519ErrorCode = kind === 'private' ? 'invalidPrivateKey' : 'invalidPublicKey';
  const prefix = kind === 'private' ? PRIVATE_KEY_PREFIX : PUBLIC_KEY_PREFIX;
  let bytes: Uint8Array;

  if (trimmed.startsWith('-----')) {
    bytes = decodeOrThrow(stripPem(trimmed), invalidCode);
    const hex = bytesToHex(bytes);
    if (hex.startsWith(prefix)) {
      bytes = hexToBytes(hex.slice(prefix.length));
    }
  }
  else if (/^[\da-f]+$/i.test(normalize(trimmed)) && normalize(trimmed).length === KEY_BYTE_LENGTH * 2) {
    bytes = hexToBytes(normalize(trimmed));
  }
  else {
    bytes = decodeOrThrow(normalize(trimmed), invalidCode);
  }

  // 私钥可能是 64 字节的扩展形式（seed + 公钥前缀），取前 32 字节作为 seed
  if (kind === 'private' && bytes.length === KEY_BYTE_LENGTH * 2) {
    bytes = bytes.slice(0, KEY_BYTE_LENGTH);
  }

  if (bytes.length !== KEY_BYTE_LENGTH) {
    throw new Ed25519Error(invalidCode);
  }

  return bytes;
}

function decodeOrThrow(value: string, code: Ed25519ErrorCode): Uint8Array {
  try {
    return base64ToBytes(value);
  }
  catch {
    throw new Ed25519Error(code);
  }
}

function parseSignature(input: string): Uint8Array {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new Ed25519Error('emptySignature');
  }

  const value = normalize(trimmed);
  const bytes = /^[\da-f]+$/i.test(value) && value.length === SIGNATURE_BYTE_LENGTH * 2
    ? hexToBytes(value)
    : decodeOrThrow(value, 'invalidSignature');

  if (bytes.length !== SIGNATURE_BYTE_LENGTH) {
    throw new Ed25519Error('invalidSignature');
  }

  return bytes;
}

/** 生成 Ed25519 密钥对，同时给出 PEM 与原始字节的 Hex / Base64 */
export function generateEd25519KeyPair(): Ed25519KeyPair {
  const secretKey = ed25519.utils.randomSecretKey();
  const publicKey = ed25519.getPublicKey(secretKey);

  return {
    privateKeyPem: bytesToPem('PRIVATE KEY', `${PRIVATE_KEY_PREFIX}${bytesToHex(secretKey)}`),
    publicKeyPem: bytesToPem('PUBLIC KEY', `${PUBLIC_KEY_PREFIX}${bytesToHex(publicKey)}`),
    privateKeyHex: bytesToHex(secretKey),
    privateKeyBase64: bytesToBase64(secretKey),
    publicKeyHex: bytesToHex(publicKey),
    publicKeyBase64: bytesToBase64(publicKey),
  };
}

export function ed25519Sign({ privateKey, message }: Ed25519SignParams): Ed25519SignatureResult {
  if (!message) {
    throw new Ed25519Error('emptyMessage');
  }

  const secretKey = parseKey(privateKey, 'private');

  try {
    const signature = ed25519.sign(utf8ToBytes(message), secretKey);
    return { base64: bytesToBase64(signature), hex: bytesToHex(signature) };
  }
  catch (error) {
    if (error instanceof Ed25519Error) {
      throw error;
    }
    throw new Ed25519Error('signFailed');
  }
}

export function ed25519Verify({ publicKey, message, signature }: Ed25519VerifyParams): boolean {
  if (!message) {
    throw new Ed25519Error('emptyMessage');
  }

  const publicKeyBytes = parseKey(publicKey, 'public');
  const signatureBytes = parseSignature(signature);

  try {
    return ed25519.verify(signatureBytes, utf8ToBytes(message), publicKeyBytes);
  }
  catch {
    return false;
  }
}
