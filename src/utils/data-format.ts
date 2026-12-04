import { parse as parseYaml, stringify as stringifyYaml } from 'yaml';
import { parse as parseToml, stringify as stringifyToml } from 'smol-toml';

export type DataFormat = 'json' | 'yaml' | 'toml';

export type DataFormatErrorCode
  = | 'parseFailed'
    | 'serializeFailed'
    | 'tomlRootNotObject'
    | 'tomlNullUnsupported';

export class DataFormatError extends Error {
  code: DataFormatErrorCode;
  format: DataFormat;

  constructor(code: DataFormatErrorCode, format: DataFormat, message: string) {
    super(message);
    this.name = 'DataFormatError';
    this.code = code;
    this.format = format;
  }
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value) && !(value instanceof Date);
}

/** TOML 只支持对象作为根节点，根数组 / 标量会直接抛弃，这里提前拦截 */
function assertTomlRoot(value: unknown): asserts value is Record<string, unknown> {
  if (!isPlainObject(value)) {
    throw new DataFormatError('tomlRootNotObject', 'toml', 'TOML root must be an object');
  }
}

/** TOML 没有 null，且 smol-toml 会静默丢掉对象里的 null 字段，这里提前报错避免数据丢失 */
function assertTomlNoNull(value: unknown): void {
  if (value === null || value === undefined) {
    throw new DataFormatError('tomlNullUnsupported', 'toml', 'TOML does not support null');
  }

  if (Array.isArray(value)) {
    value.forEach(item => assertTomlNoNull(item));
    return;
  }

  if (isPlainObject(value)) {
    Object.values(value).forEach(item => assertTomlNoNull(item));
  }
}

export function parseDocument(text: string, format: DataFormat): unknown {
  try {
    switch (format) {
      case 'json':
        return JSON.parse(text);
      case 'yaml':
        return parseYaml(text);
      case 'toml':
        return parseToml(text);
      default:
        throw new Error(`Unsupported format: ${format}`);
    }
  }
  catch (error) {
    if (error instanceof DataFormatError) {
      throw error;
    }
    throw new DataFormatError('parseFailed', format, messageOf(error));
  }
}

export function stringifyDocument(value: unknown, format: DataFormat): string {
  if (format === 'toml') {
    assertTomlRoot(value);
    assertTomlNoNull(value);
  }

  try {
    switch (format) {
      case 'json':
        return JSON.stringify(value, null, 2);
      case 'yaml':
        // lineWidth: 0 关闭长字符串自动折行，保持一行一个值
        return stringifyYaml(value, { indent: 2, lineWidth: 0 });
      case 'toml':
        return stringifyToml(value);
      default:
        throw new Error(`Unsupported format: ${format}`);
    }
  }
  catch (error) {
    if (error instanceof DataFormatError) {
      throw error;
    }
    throw new DataFormatError('serializeFailed', format, messageOf(error));
  }
}

export function convertDocument(text: string, from: DataFormat, to: DataFormat): string {
  return stringifyDocument(parseDocument(text, from), to);
}