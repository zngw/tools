// 明文编码：浏览器自带 UTF-8 的编解码，GBK 只有解码器，编码表在首次使用时反向生成
export type TextCharset = 'UTF-8' | 'GBK';

const utf8Encoder = new TextEncoder();
const utf8Decoder = new TextDecoder('utf-8');

let gbkDecoder: TextDecoder | null = null;
let gbkEncodeMap: Map<string, number[]> | null = null;

function getGbkDecoder(): TextDecoder {
  gbkDecoder ??= new TextDecoder('gbk');
  return gbkDecoder;
}

/**
 * 由浏览器的 GBK 解码器反向生成编码表：
 * 遍历所有合法的 GBK 单 / 双字节组合，解码成字符后反过来记下「字符 -> 字节」。
 * 只构建一次（约 2.4 万个组合，几十毫秒），之后 GBK 编码就是查表。
 */
function getGbkEncodeMap(): Map<string, number[]> {
  if (gbkEncodeMap) {
    return gbkEncodeMap;
  }

  const map = new Map<string, number[]>();
  const decoder = getGbkDecoder();

  // 单字节区：0x00-0x7F 与 ASCII 一致，这里只补 0x80 起的扩展单字节（如欧元符号）
  const singleByte = new Uint8Array(1);
  for (let byte = 0x80; byte <= 0xff; byte++) {
    singleByte[0] = byte;
    const char = decoder.decode(singleByte);
    if (char.length === 1 && char !== '\uFFFD' && !map.has(char)) {
      map.set(char, [byte]);
    }
  }

  // 双字节区：首字节 0x81-0xFE，尾字节 0x40-0xFE（0x7F 非法）
  const pair = new Uint8Array(2);
  for (let lead = 0x81; lead <= 0xfe; lead++) {
    for (let trail = 0x40; trail <= 0xfe; trail++) {
      if (trail === 0x7f) {
        continue;
      }

      pair[0] = lead;
      pair[1] = trail;
      const char = decoder.decode(pair);
      if (char.length === 1 && char !== '\uFFFD' && !map.has(char)) {
        map.set(char, [lead, trail]);
      }
    }
  }

  gbkEncodeMap = map;
  return map;
}

/** 文本 -> 字节数组；GBK 无法表示的字符（如 emoji）用 '?' 代替 */
export function textToBytes(text: string, charset: TextCharset): number[] {
  if (charset === 'UTF-8') {
    return Array.from(utf8Encoder.encode(text));
  }

  const map = getGbkEncodeMap();
  const bytes: number[] = [];

  // 按码点迭代：代理对（emoji 等）会作为整体取出，GBK 表达不了就落到 '?'
  for (const char of text) {
    const codePoint = char.codePointAt(0) ?? 0;
    if (codePoint <= 0x7f) {
      bytes.push(codePoint);
      continue;
    }

    const mapped = map.get(char);
    if (mapped) {
      bytes.push(...mapped);
    }
    else {
      bytes.push(0x3f);
    }
  }

  return bytes;
}

export function bytesToText(bytes: number[], charset: TextCharset): string {
  const data = Uint8Array.from(bytes);

  return charset === 'UTF-8' ? utf8Decoder.decode(data) : getGbkDecoder().decode(data);
}