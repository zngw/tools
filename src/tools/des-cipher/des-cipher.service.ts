import CryptoJS from 'crypto-js';
import { bytesToText, textToBytes } from '@/utils/text-charset';
import type { TextCharset } from '@/utils/text-charset';

export type DesTextCharset = TextCharset;

export type DesAlgorithm = 'DES' | 'TripleDES';
export type DesMode = 'ECB' | 'CBC' | 'CFB' | 'OFB' | 'CTR';
export type DesPadding = 'PKCS7' | 'PKCS5' | 'ZeroPadding' | 'AnsiX923' | 'Iso10126' | 'NoPadding';
export type DesCipherFormat = 'Hex' | 'Base64';

export interface DesCipherOptions {
  algorithm: DesAlgorithm
  mode: DesMode
  padding: DesPadding
  /** 明文编码：加密时用于编码输入，解密时用于解码输出 */
  textCharset: DesTextCharset
  /** 密文格式：加密时用于序列化输出，解密时用于解析输入 */
  cipherFormat: DesCipherFormat
  key: string
  iv: string
}

/**
 * WordArray 只在 service 内部流转，这里用结构化类型声明，避免依赖 @types/crypto-js 未导出的内部类型
 */
interface WordArrayLike {
  words: number[]
  sigBytes: number
}

type WordArray = ReturnType<typeof CryptoJS.lib.WordArray.create>;
// crypto-js 的配置类型未导出，从 encrypt 的入参反推（其索引签名为 any，可直接放 mode / padding / iv）
type CipherConfig = NonNullable<Parameters<typeof CryptoJS.DES.encrypt>[2]>;
// 同上：decrypt 形参声明为 CipherParams | string，这里从函数签名取出类型，避免引用未导出的 CipherParams
type DecryptPayload = Parameters<typeof CryptoJS.DES.decrypt>[0];

/** DES 密钥 8 字节、3DES 密钥 24 字节 */
const keyByteLengths: Record<DesAlgorithm, number> = {
  DES: 8,
  TripleDES: 24,
};

/** DES 分组 8 字节，IV 同样按 8 字节处理 */
const ivByteLength = 8;

/** 密钥与 IV 固定按 UTF-8 编码，与明文的字符集选择无关 */
const keyCharset: DesTextCharset = 'UTF-8';

const modeStrategies: Record<DesMode, CipherConfig['mode']> = {
  ECB: CryptoJS.mode.ECB,
  CBC: CryptoJS.mode.CBC,
  CFB: CryptoJS.mode.CFB,
  OFB: CryptoJS.mode.OFB,
  CTR: CryptoJS.mode.CTR,
};

const paddingStrategies: Record<DesPadding, CipherConfig['padding']> = {
  PKCS7: CryptoJS.pad.Pkcs7,
  // crypto-js 没有独立的 PKCS5 实现：两者算法一致（8 字节分组下等价），官方也是复用 Pkcs7
  PKCS5: CryptoJS.pad.Pkcs7,
  ZeroPadding: CryptoJS.pad.ZeroPadding,
  AnsiX923: CryptoJS.pad.AnsiX923,
  Iso10126: CryptoJS.pad.Iso10126,
  NoPadding: CryptoJS.pad.NoPadding,
};

function getCipher(algorithm: DesAlgorithm) {
  return algorithm === 'TripleDES' ? CryptoJS.TripleDES : CryptoJS.DES;
}

function wordArrayToBytes(wordArray: WordArrayLike): number[] {
  const bytes: number[] = [];
  for (let index = 0; index < wordArray.sigBytes; index++) {
    bytes.push((wordArray.words[index >>> 2] >>> (24 - (index % 4) * 8)) & 0xff);
  }
  return bytes;
}

function bytesToWordArray(bytes: number[]): WordArray {
  const words = new Array<number>(Math.ceil(bytes.length / 4)).fill(0);
  bytes.forEach((byte, index) => {
    words[index >>> 2] |= byte << (24 - (index % 4) * 8);
  });
  return CryptoJS.lib.WordArray.create(words, bytes.length);
}

/** 密钥与 IV：按 UTF-8 编码后固定为指定字节长度，不足补 0x00，超出截断 */
function fitKey(text: string, byteLength: number): WordArray {
  const bytes = textToBytes(text, keyCharset).slice(0, byteLength);
  while (bytes.length < byteLength) {
    bytes.push(0x00);
  }
  return bytesToWordArray(bytes);
}

function buildConfig(options: DesCipherOptions, iv: WordArray): CipherConfig {
  const cfg: CipherConfig = {
    mode: modeStrategies[options.mode],
    padding: paddingStrategies[options.padding],
  };

  // ECB 不需要 IV，其余模式必须传入 IV
  if (options.mode !== 'ECB') {
    cfg.iv = iv;
  }

  return cfg;
}

function stringifyCiphertext(ciphertext: WordArray, cipherFormat: DesCipherFormat): string {
  return cipherFormat === 'Hex' ? CryptoJS.enc.Hex.stringify(ciphertext) : CryptoJS.enc.Base64.stringify(ciphertext);
}

// 把左栏文本按密文格式还原成 WordArray；格式非法时直接抛错交给页面提示
function parseCiphertext(ciphertext: string, cipherFormat: DesCipherFormat): WordArray {
  const trimmed = ciphertext.trim();

  if (cipherFormat === 'Hex') {
    if (!/^[0-9a-fA-F]+$/.test(trimmed) || trimmed.length % 2 !== 0) {
      throw new Error('Invalid hex ciphertext');
    }

    const parsed = CryptoJS.enc.Hex.parse(trimmed);
    return CryptoJS.lib.WordArray.create(parsed.words, parsed.sigBytes);
  }

  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(trimmed)) {
    throw new Error('Invalid base64 ciphertext');
  }

  // enc.Base64.parse 返回的同样是 WordArray，这里显式 create 规整 words / sigBytes
  const parsed = CryptoJS.enc.Base64.parse(trimmed);
  return CryptoJS.lib.WordArray.create(parsed.words, parsed.sigBytes);
}

export function desEncrypt(plaintext: string, options: DesCipherOptions): string {
  const cipher = getCipher(options.algorithm);
  const key = fitKey(options.key, keyByteLengths[options.algorithm]);
  const iv = fitKey(options.iv, ivByteLength);

  const params = cipher.encrypt(
    bytesToWordArray(textToBytes(plaintext, options.textCharset)),
    key,
    buildConfig(options, iv),
  );

  return stringifyCiphertext(params.ciphertext, options.cipherFormat);
}

export function desDecrypt(ciphertext: string, options: DesCipherOptions): string {
  const cipher = getCipher(options.algorithm);
  const key = fitKey(options.key, keyByteLengths[options.algorithm]);
  const iv = fitKey(options.iv, ivByteLength);

  // crypto-js 运行时接受 { ciphertext } 这种裸结构（内部只读取 .ciphertext），
  // CipherParams 类型未导出，集中在这里做一次断言
  const raw = { ciphertext: parseCiphertext(ciphertext, options.cipherFormat) } as unknown as DecryptPayload;

  return bytesToText(wordArrayToBytes(cipher.decrypt(raw, key, buildConfig(options, iv))), options.textCharset);
}