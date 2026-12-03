export type UrlEncodingModeKey = 'component' | 'uri' | 'escape';

export interface UrlEncodingModeDefinition {
  /** 语言包 `tools.url-encoder.modes.<key>` 的尾段，同时作为 select 的 value */
  key: UrlEncodingModeKey;
  encode: (value: string) => string;
  decode: (value: string) => string;
}

/**
 * 编码方式列表（默认 encodeURIComponent）：
 * - component: encodeURIComponent / decodeURIComponent，整段按 URL 组件编码，空格、: / ? 等全部转义；
 * - uri: encodeURI / decodeURI，保留 URL 结构字符（: / ? # & = 等）；
 * - escape: escape / unescape。这两个是已废弃的全局函数（MDN: legacy），
 *   为兼容老系统保留：非 ASCII 按 UTF-16 码元编码为 %uXXXX，而不是 UTF-8 的 %XX。
 */
export const urlEncodingModes: UrlEncodingModeDefinition[] = [
  {
    key: 'component',
    encode: value => encodeURIComponent(value),
    decode: value => decodeURIComponent(value),
  },
  {
    key: 'uri',
    encode: value => encodeURI(value),
    decode: value => decodeURI(value),
  },
  {
    key: 'escape',
    encode: value => escape(value),
    decode: value => unescape(value),
  },
];

/** 按所选方式编码；失败（如单独的代理项）返回 null */
export function tryEncodeUrl(value: string, mode: UrlEncodingModeKey): string | null {
  const definition = urlEncodingModes.find(item => item.key === mode);
  if (!definition) {
    return null;
  }

  try {
    return definition.encode(value);
  }
  catch {
    return null;
  }
}

/** 按所选方式解码；失败（非法的 % 序列）返回 null */
export function tryDecodeUrl(value: string, mode: UrlEncodingModeKey): string | null {
  const definition = urlEncodingModes.find(item => item.key === mode);
  if (!definition) {
    return null;
  }

  try {
    return definition.decode(value);
  }
  catch {
    return null;
  }
}
