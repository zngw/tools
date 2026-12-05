import { tool as base64StringConverter } from './base64-string-converter';
import { tool as md5Encryption } from './md5-encryption';
import { tool as hmacGenerator } from './hmac-generator';
import { tool as desCipher } from './des-cipher';
import { tool as aesCipher } from './aes-cipher';
import { tool as rsaCipher } from './rsa-cipher';
import { tool as rsaSignature } from './rsa-signature';
import { tool as rsaKeyPairGenerator } from './rsa-key-pair-generator';
import { tool as ed25519KeyPairGenerator } from './ed25519-key-pair-generator';
import { tool as otpCodeGenerator } from './otp-code-generator';
import { tool as dateTimeConverter } from './date-time-converter';
import { tool as dataFormatConverter } from './data-format-converter';
import { tool as dataFormatValidator } from './data-format-validator';
import { tool as jsonMinifier } from './json-minifier';
import { tool as urlEncoder } from './url-encoder';
import { tool as jwtParser } from './jwt-parser';
import { tool as sslCertificateChecker } from './ssl-certificate-checker';
import { tool as httpRequest } from './http-request';
import { tool as ipQuery } from './ip-query';
import type { ToolCategory } from './tools.types';

// 工具注册表：新增工具时在这里注册即可，
// 路由、侧边栏菜单、首页卡片会自动生成。
// 分类名使用小写英文标识符，展示时通过 `tools.categories.<分类名>` 做多语言翻译。
export const toolsByCategory: ToolCategory[] = [
  {
    name: 'Crypto',
    components: [
      md5Encryption,
      hmacGenerator,
      desCipher,
      aesCipher,
      rsaCipher,
      rsaSignature,
      rsaKeyPairGenerator,
      ed25519KeyPairGenerator,
      otpCodeGenerator,
    ],
  },
  {
    name: 'Converter',
    components: [base64StringConverter, dateTimeConverter, dataFormatConverter, dataFormatValidator, jsonMinifier],
  },
  {
    name: 'Web',
    components: [httpRequest, ipQuery, urlEncoder, jwtParser, sslCertificateChecker],
  },
];

export const tools = toolsByCategory.flatMap(({ components }) => components);
export const toolsWithCategory = toolsByCategory.flatMap(({ components, name }) =>
  components.map(tool => ({ category: name, ...tool })),
);
