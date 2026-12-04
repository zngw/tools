import { parseAllDocuments } from 'yaml';
import type { DataFormat } from '@/utils/data-format';
import { DataFormatError, parseDocument, stringifyDocument } from '@/utils/data-format';

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** 兼容带 UTF-8 BOM 的文件内容，否则 JSON.parse 会把 BOM 当成非法字符 */
function stripBom(text: string): string {
  return text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text;
}

function firstYamlError(documents: ReturnType<typeof parseAllDocuments>): string | null {
  for (const document of documents) {
    const error = document.errors[0];
    if (error) {
      return error.message.trim();
    }

    // 语法错误之外，未定义的锚点引用只有真正取值时才会报错，这里提前暴露
    try {
      document.toJS();
    }
    catch (error) {
      return messageOf(error);
    }
  }

  return null;
}

/** 只做语法校验，返回 null 表示通过；错误信息里包含库给出的行列信息与代码片段 */
export function validateDocument(text: string, format: DataFormat): string | null {
  const source = stripBom(text);

  try {
    if (format === 'yaml') {
      return firstYamlError(parseAllDocuments(source));
    }

    parseDocument(source, format);
    return null;
  }
  catch (error) {
    return messageOf(error).trim();
  }
}

/**
 * 美化：YAML 使用 Document API 重新序列化，保留注释、锚点与多文档分隔符；
 * JSON / TOML 解析后统一序列化，其中 TOML 的注释不会保留。
 */
export function beautifyDocument(text: string, format: DataFormat): string {
  const source = stripBom(text);

  if (format === 'yaml') {
    const documents = parseAllDocuments(source);
    const error = firstYamlError(documents);
    if (error) {
      throw new DataFormatError('parseFailed', 'yaml', error);
    }

    return documents.map(document => document.toString({ indent: 2, lineWidth: 0 })).join('');
  }

  return stringifyDocument(parseDocument(source, format), format);
}