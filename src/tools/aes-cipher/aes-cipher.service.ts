import CryptoJS from 'crypto-js';

export type AesKeySize = 128 | 192 | 256;
export type AesMode = 'ECB' | 'CBC' | 'CFB' | 'OFB' | 'CTR';
export type AesPadding = 'PKCS7' | 'PKCS5' | 'ZeroPadding' | 'AnsiX923' | 'Iso10126' | 'NoPadding';
export type AesCharset = 'UTF-8' | 'ISO-8859-1';
export type AesOutputFormat = 'Hex' | 'Base64';

export interface AesCipherOptions {
  keySize: AesKeySize
  mode: AesMode
  padding: AesPadding
  charset: AesCharset
  outputFormat: AesOutputFormat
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
type CipherConfig = NonNullable<Parameters<typeof CryptoJS.AES.encrypt>[2]>;
// 同上：decrypt 形参声明为 CipherParams | string，这里从函数签名取出类型，避免引用未导出的 CipherParams
type DecryptPayload = Parameters<typeof CryptoJS.AES.decrypt>[0];

/** AES 分组固定 16 字节，IV 同样按 16 字节处理；密钥长度 = bits / 8（16 / 24 / 32 字节） */
const keyByteLengths: Record<AesKeySize, number> = {
  128: 16,
  192: 24,
  256: 32,
};

const ivByteLength = 16;

const modeStrategies: Record<AesMode, CipherConfig['mode']> = {
  ECB: CryptoJS.mode.ECB,
  CBC: CryptoJS.mode.CBC,
  CFB: CryptoJS.mode.CFB,
  OFB: CryptoJS.mode.OFB,
  CTR: CryptoJS.mode.CTR,
};

const paddingStrategies: Record<AesPadding, CipherConfig['padding']> = {
  PKCS7: CryptoJS.pad.Pkcs7,
  // crypto-js 没有独立的 PKCS5 实现：两者算法一致（分组对齐后等价），官方也是复用 Pkcs7
  PKCS5: CryptoJS.pad.Pkcs7,
  ZeroPadding: CryptoJS.pad.ZeroPadding,
  AnsiX923: CryptoJS.pad.AnsiX923,
  Iso10126: CryptoJS.pad.Iso10126,
  NoPadding: CryptoJS.pad.NoPadding,
};

function parseByCharset(text: string, charset: AesCharset): WordArray {
  return charset === 'ISO-8859-1' ? CryptoJS.enc.Latin1.parse(text) : CryptoJS.enc.Utf8.parse(text);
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

// 密钥与 IV：按字符集编码后固定为指定字节长度，不足补 0x00，超出截断
function fitKey(text: string, charset: AesCharset, byteLength: number): WordArray {
  const bytes = wordArrayToBytes(parseByCharset(text, charset)).slice(0, byteLength);
  while (bytes.length < byteLength) {
    bytes.push(0x00);
  }
  return bytesToWordArray(bytes);
}

function buildConfig(options: AesCipherOptions, iv: WordArray): CipherConfig {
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

function stringifyCiphertext(ciphertext: WordArray, outputFormat: AesOutputFormat): string {
  return outputFormat === 'Hex'
    ? CryptoJS.enc.Hex.stringify(ciphertext)
    : CryptoJS.enc.Base64.stringify(ciphertext);
}

// 把左栏文本按输出格式还原成密文 WordArray；格式非法时直接抛错交给页面提示
function parseCiphertext(ciphertext: string, outputFormat: AesOutputFormat): WordArray {
  const trimmed = ciphertext.trim();

  if (outputFormat === 'Hex') {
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

function stringifyPlaintext(plaintext: WordArray, charset: AesCharset): string {
  return charset === 'ISO-8859-1'
    ? plaintext.toString(CryptoJS.enc.Latin1)
    : plaintext.toString(CryptoJS.enc.Utf8);
}

export function aesEncrypt(plaintext: string, options: AesCipherOptions): string {
  const key = fitKey(options.key, options.charset, keyByteLengths[options.keySize]);
  const iv = fitKey(options.iv, options.charset, ivByteLength);
  const params = CryptoJS.AES.encrypt(parseByCharset(plaintext, options.charset), key, buildConfig(options, iv));

  return stringifyCiphertext(params.ciphertext, options.outputFormat);
}

export function aesDecrypt(ciphertext: string, options: AesCipherOptions): string {
  const key = fitKey(options.key, options.charset, keyByteLengths[options.keySize]);
  const iv = fitKey(options.iv, options.charset, ivByteLength);

  // crypto-js 运行时接受 { ciphertext } 这种裸结构（内部只读取 .ciphertext），
  // CipherParams 类型未导出，集中在这里做一次断言
  const raw = { ciphertext: parseCiphertext(ciphertext, options.outputFormat) } as unknown as DecryptPayload;

  return stringifyPlaintext(CryptoJS.AES.decrypt(raw, key, buildConfig(options, iv)), options.charset);
}
