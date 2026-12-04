export interface DateTimeFormatDefinition {
  /** 格式标识，同时作为语言包 `tools.date-time-converter.formats.<key>` 的尾段与 select 的 value */
  key: string;
  /** 按该格式把输入字符串解析为 Date；解析失败返回 null */
  parse: (value: string) => Date | null;
  /** 把 Date 格式化为该格式的字符串 */
  format: (date: Date) => string;
}

const TIMESTAMP_REGEX = /^\d{1,13}$/;
const UNIX_TIMESTAMP_REGEX = /^\d{1,10}$/;
const MONGO_OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;
const EXCEL_REGEX = /^-?\d+(\.\d+)?$/;
const ISO_9075_REGEX = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2}):(\d{2})(\.\d{1,6})?(Z|[+-]\d{2}:?\d{2})?$/;
const ISO_8601_LIKE_REGEX = /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d{1,6})?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/i;
const RFC_7231_REGEX = /^[A-Za-z]{3}, \d{2} [A-Za-z]{3} \d{4} \d{2}:\d{2}:\d{2} GMT$/;
const DECIMAL_REGEX = /^-?\d+\.\d+$/;

function padNumber(value: number, length = 2): string {
  return String(value).padStart(length, '0');
}

/** 交给引擎的 Date.parse：ISO 8601 / RFC 3339 / RFC 7231 / UTC / JS locale 都能直接解析 */
function parseDateParsable(value: string): Date | null {
  const ms = Date.parse(value.trim());
  return Number.isNaN(ms) ? null : new Date(ms);
}

function parseTimestamp(value: string): Date | null {
  const trimmed = value.trim();
  return TIMESTAMP_REGEX.test(trimmed) ? new Date(Number(trimmed)) : null;
}

function parseUnixTimestamp(value: string): Date | null {
  const trimmed = value.trim();
  return UNIX_TIMESTAMP_REGEX.test(trimmed) ? new Date(Number(trimmed) * 1000) : null;
}

function parseMongoObjectId(value: string): Date | null {
  const trimmed = value.trim();
  if (!MONGO_OBJECT_ID_REGEX.test(trimmed)) {
    return null;
  }

  // ObjectId 前 4 字节（8 个 hex 字符）是 Unix 秒
  return new Date(Number.parseInt(trimmed.slice(0, 8), 16) * 1000);
}

function parseExcel(value: string): Date | null {
  const trimmed = value.trim();
  return EXCEL_REGEX.test(trimmed) ? new Date((Number(trimmed) - 25569) * 86400 * 1000) : null;
}

function parseISO9075(value: string): Date | null {
  const match = value.trim().match(ISO_9075_REGEX);
  if (!match) {
    return null;
  }

  const [, year, month, day, hour, minute, second, fraction, timezone] = match;
  if (timezone) {
    const parsed = Date.parse(`${year}-${month}-${day}T${hour}:${minute}:${second}${fraction ?? ''}${timezone === 'Z' ? 'Z' : timezone}`);
    return Number.isNaN(parsed) ? null : new Date(parsed);
  }

  // 无时区后缀时按本地时间解析（与 date-fns 的 parseISO 行为一致）
  const ms = fraction ? Math.round(Number(fraction) * 1000) : 0;
  const date = new Date(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute), Number(second), ms);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatToISO9075(date: Date): string {
  return (
    `${padNumber(date.getFullYear(), 4)}-${padNumber(date.getMonth() + 1)}-${padNumber(date.getDate())} ` +
    `${padNumber(date.getHours())}:${padNumber(date.getMinutes())}:${padNumber(date.getSeconds())}`
  );
}

// ObjectId 后缀在模块加载时随机生成一次：避免 useNow 每秒刷新结果时随机值来回跳动
function createRandomHex(byteLength: number): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, byte => padNumber(byte, 2)).join('');
}

const objectIdRandomSuffix = createRandomHex(8);

function formatToMongoObjectId(date: Date): string {
  const seconds = Math.floor(date.getTime() / 1000);
  return `${seconds.toString(16).padStart(8, '0')}${objectIdRandomSuffix}`;
}

/**
 * 全部日期时间格式定义（输入解析 + 输出展示共用一份列表），
 * label 由页面通过语言包 `tools.date-time-converter.formats.<key>` 渲染。
 */
export const dateFormats: DateTimeFormatDefinition[] = [
  { key: 'jsLocale', parse: parseDateParsable, format: date => date.toLocaleString() },
  { key: 'iso8601', parse: parseDateParsable, format: date => date.toISOString() },
  { key: 'iso9075', parse: parseISO9075, format: formatToISO9075 },
  { key: 'rfc3339', parse: parseDateParsable, format: date => date.toISOString() },
  { key: 'rfc7231', parse: parseDateParsable, format: date => date.toUTCString() },
  { key: 'unixTimestamp', parse: parseUnixTimestamp, format: date => String(Math.floor(date.getTime() / 1000)) },
  { key: 'timestamp', parse: parseTimestamp, format: date => String(date.getTime()) },
  { key: 'utc', parse: parseDateParsable, format: date => date.toUTCString() },
  { key: 'mongoObjectId', parse: parseMongoObjectId, format: formatToMongoObjectId },
  {
    key: 'excel',
    parse: parseExcel,
    format: date => String(date.getTime() / 86400000 + 25569),
  },
];

/**
 * 根据输入字符串猜测最可能的时间格式（只在页面自动切换「输入格式」时使用）。
 * 优先匹配特征明显的格式，数值再按位数区分秒 / 毫秒 / Excel 序列号，最后才回退到 Date.parse。
 */
export function detectDateTimeFormatKey(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  if (MONGO_OBJECT_ID_REGEX.test(trimmed)) {
    return 'mongoObjectId';
  }

  if (ISO_8601_LIKE_REGEX.test(trimmed)) {
    if (trimmed.includes('T')) {
      return /(?:Z|[+-]\d{2}:?\d{2})$/i.test(trimmed) ? 'rfc3339' : 'iso8601';
    }
    // 年-月-日 时:分:秒（用空格分隔）按 ISO 9075 处理，纯日期按 ISO 8601
    return trimmed.includes(' ') ? 'iso9075' : 'iso8601';
  }

  if (RFC_7231_REGEX.test(trimmed)) {
    return 'rfc7231';
  }

  if (/\bUTC$/i.test(trimmed)) {
    return 'utc';
  }

  if (DECIMAL_REGEX.test(trimmed) || trimmed.startsWith('-')) {
    return 'excel';
  }

  if (/^\d+$/.test(trimmed)) {
    if (trimmed.length === 13 || trimmed.length === 11 || trimmed.length === 12) {
      return 'timestamp';
    }

    // 5 位整数更可能是 Excel 序列号（20000 ~ 60000 覆盖 1954 ~ 2064）
    if (trimmed.length === 5) {
      const serial = Number(trimmed);
      if (serial >= 20000 && serial <= 60000) {
        return 'excel';
      }
    }

    return trimmed.length <= 10 ? 'unixTimestamp' : 'timestamp';
  }

  // 其余能交给 Date.parse 的，按 JS locale 字符串处理
  return parseDateParsable(trimmed) ? 'jsLocale' : null;
}
