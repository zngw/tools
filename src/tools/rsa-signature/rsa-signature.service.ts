import { md, pki, util } from 'node-forge';

export type RsaDigestAlgorithm = 'sha1' | 'sha256' | 'sha384' | 'sha512';

export type RsaSignatureErrorCode =
  | 'emptyPrivateKey'
  | 'emptyPublicKey'
  | 'emptyContent'
  | 'emptySignature'
  | 'invalidPrivateKey'
  | 'invalidPublicKey'
  | 'invalidSignature'
  | 'invalidCipher'
  | 'signFailed'
  | 'decryptFailed';

export class RsaSignatureError extends Error {
  code: RsaSignatureErrorCode;

  constructor(code: RsaSignatureErrorCode) {
    super(code);
    this.name = 'RsaSignatureError';
    this.code = code;
  }
}

export interface RsaSignParams {
  privateKeyPem: string
  content: string
  algorithm: RsaDigestAlgorithm
}

export interface RsaVerifyParams {
  publicKeyPem: string
  content: string
  signature: string
  algorithm: RsaDigestAlgorithm
}

export interface RsaPublicDecryptParams {
  publicKeyPem: string
  cipher: string
}

export interface RsaSignatureResult {
  base64: string
  hex: string
}

// node-forge 的原始 RSA 公钥运算（pki.rsa.decrypt）没有写进 @types/node-forge，这里补一个本地声明
interface RsaRawOperations {
  decrypt: (data: string, key: pki.rsa.PublicKey, pub: boolean, messageLength: false) => string
}

const rsa = pki.rsa as unknown as RsaRawOperations;

function createDigest(algorithm: RsaDigestAlgorithm): md.MessageDigest {
  if (algorithm === 'sha1') {
    return md.sha1.create();
  }
  if (algorithm === 'sha256') {
    return md.sha256.create();
  }
  if (algorithm === 'sha384') {
    return md.sha384.create();
  }
  return md.sha512.create();
}

/** 按摘要算法对原文（UTF-8 字节）做哈希，返回填充好的摘要对象 */
function hashContent(content: string, algorithm: RsaDigestAlgorithm): md.MessageDigest {
  return createDigest(algorithm).update(util.encodeUtf8(content), 'raw');
}

function readPrivateKey(privateKeyPem: string): pki.rsa.PrivateKey {
  const pem = privateKeyPem.trim();
  if (!pem) {
    throw new RsaSignatureError('emptyPrivateKey');
  }
  try {
    return pki.privateKeyFromPem(pem);
  }
  catch {
    throw new RsaSignatureError('invalidPrivateKey');
  }
}

function readPublicKey(publicKeyPem: string): pki.rsa.PublicKey {
  const pem = publicKeyPem.trim();
  if (!pem) {
    throw new RsaSignatureError('emptyPublicKey');
  }
  try {
    return pki.publicKeyFromPem(pem);
  }
  catch {
    throw new RsaSignatureError('invalidPublicKey');
  }
}

function decodeBase64(input: string, code: RsaSignatureErrorCode): string {
  const value = input.replace(/\s/g, '');
  if (!value || !/^[\da-z+/]+={0,2}$/i.test(value)) {
    throw new RsaSignatureError(code);
  }
  return util.decode64(value);
}

/** 私钥签名：PKCS#1 v1.5，forge 需要摘要对象本身（内部会读取 algorithm 并调用 digest()） */
export function rsaSign({ privateKeyPem, content, algorithm }: RsaSignParams): RsaSignatureResult {
  if (!content) {
    throw new RsaSignatureError('emptyContent');
  }

  const privateKey = readPrivateKey(privateKeyPem);

  try {
    const signature = privateKey.sign(hashContent(content, algorithm));
    return { base64: util.encode64(signature), hex: util.bytesToHex(signature) };
  }
  catch (error) {
    if (error instanceof RsaSignatureError) {
      throw error;
    }
    throw new RsaSignatureError('signFailed');
  }
}

/** 公钥验签：verify 接收「摘要字节」的二进制字符串；forge 抛异常时同样按验签失败处理 */
export function rsaVerify({ publicKeyPem, content, signature, algorithm }: RsaVerifyParams): boolean {
  if (!content) {
    throw new RsaSignatureError('emptyContent');
  }
  if (!signature.trim()) {
    throw new RsaSignatureError('emptySignature');
  }

  const publicKey = readPublicKey(publicKeyPem);
  const digest = hashContent(content, algorithm);
  const signatureBytes = decodeBase64(signature, 'invalidSignature');

  try {
    return publicKey.verify(digest.digest().getBytes(), signatureBytes);
  }
  catch {
    return false;
  }
}

/** 去掉 PKCS#1 v1.5 的 0x00 0x01 0xFF.. 0x00（兼容 0x02 随机填充）前缀 */
function stripPkcs1Padding(encoded: string): string {
  const body = encoded.charCodeAt(0) === 0 ? encoded.slice(1) : encoded;
  const blockType = body.charCodeAt(0);
  if (blockType !== 1 && blockType !== 2) {
    throw new RsaSignatureError('decryptFailed');
  }

  const data = body.slice(1);
  const separator = data.indexOf('\u0000');
  if (separator < 1 || separator === data.length - 1) {
    throw new RsaSignatureError('decryptFailed');
  }

  if (blockType === 1) {
    for (const byte of data.slice(0, separator)) {
      if (byte.charCodeAt(0) !== 0xff) {
        throw new RsaSignatureError('decryptFailed');
      }
    }
  }

  return data.slice(separator + 1);
}

/** 部分实现会把密文的前导 0x00 字节丢掉，这里补齐到密钥长度再运算 */
function padToBlockSize(cipherBytes: string, blockSize: number): string {
  if (cipherBytes.length >= blockSize || cipherBytes.length < blockSize - 8) {
    return cipherBytes;
  }
  return '\u0000'.repeat(blockSize - cipherBytes.length) + cipherBytes;
}

/**
 * 公钥解密（对应「私钥加密、公钥解密」的用法）：
 * node-forge 的公钥对象上没有 decrypt 方法，这里用原始 RSA 公钥运算 + 手工去填充实现。
 */
export function rsaDecryptWithPublicKey({ publicKeyPem, cipher }: RsaPublicDecryptParams): string {
  const publicKey = readPublicKey(publicKeyPem);
  const cipherBytes = decodeBase64(cipher, 'invalidCipher');
  const blockSize = Math.ceil(publicKey.n.bitLength() / 8);

  try {
    const plain = stripPkcs1Padding(rsa.decrypt(padToBlockSize(cipherBytes, blockSize), publicKey, true, false));
    try {
      return util.decodeUtf8(plain);
    }
    catch {
      return plain;
    }
  }
  catch (error) {
    if (error instanceof RsaSignatureError) {
      throw error;
    }
    throw new RsaSignatureError('decryptFailed');
  }
}
