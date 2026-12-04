function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** 兼容带 UTF-8 BOM 的文件内容，否则 JSON.parse 会把 BOM 当成非法字符 */
function stripBom(text: string): string {
  return text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text;
}

/** 只做语法校验，返回 null 表示通过 */
export function validateJson(text: string): string | null {
  try {
    JSON.parse(stripBom(text));
    return null;
  }
  catch (error) {
    return messageOf(error).trim();
  }
}

/**
 * 压缩：只删除字符串外的空白字符，不重新序列化。
 * 这样数字写法（如 1e3）、键顺序、重复键和 \u 转义都会原样保留。
 */
export function minifyJson(text: string): string {
  const source = stripBom(text);
  let result = '';
  let inString = false;
  let escaped = false;

  for (const char of source) {
    if (inString) {
      result += char;
      if (escaped) {
        escaped = false;
      }
      else if (char === '\\') {
        escaped = true;
      }
      else if (char === '"') {
        inString = false;
      }
      continue;
    }

    if (char === '"') {
      inString = true;
      result += char;
      continue;
    }

    if (char === ' ' || char === '\n' || char === '\r' || char === '\t') {
      continue;
    }

    result += char;
  }

  return result;
}

export function byteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}