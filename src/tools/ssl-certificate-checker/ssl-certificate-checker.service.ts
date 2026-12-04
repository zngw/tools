// @peculiar/x509 依赖 tsyringe，必须先加载 reflect-metadata 才能拿到完整的元数据支持
import 'reflect-metadata';
import * as x509 from '@peculiar/x509';
import { sha1 } from '@noble/hashes/legacy.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex } from '@noble/hashes/utils.js';

export interface DistinguishedNameEntry {
  key: string;
  value: string;
}

export interface SanGroups {
  dns: string[];
  ip: string[];
  email: string[];
  url: string[];
  other: string[];
}

export interface BasicConstraints {
  ca: boolean;
  pathLength?: number;
}

export type CertificateStatus = 'valid' | 'expired' | 'notYetValid';

export interface ParsedCertificate {
  pem: string;
  subject: string;
  subjectEntries: DistinguishedNameEntry[];
  issuer: string;
  issuerEntries: DistinguishedNameEntry[];
  commonName: string;
  serialNumber: string;
  notBefore: number;
  notAfter: number;
  signatureAlgorithm: string;
  publicKeyAlgorithm: string;
  publicKeyBits?: number;
  publicKeyCurve?: string;
  san: SanGroups;
  keyUsage: string[];
  extendedKeyUsage: string[];
  certificatePolicies: string[];
  basicConstraints: BasicConstraints | null;
  subjectKeyIdentifier?: string;
  authorityKeyIdentifier?: string;
  sha256Fingerprint: string;
  sha1Fingerprint: string;
  status: CertificateStatus;
  daysRemaining: number;
  isCa: boolean;
}

/** 已知扩展密钥用途 OID -> 语言包尾段（`tools.ssl-certificate-checker.extendedKeyUsages.<key>`） */
export const EXTENDED_KEY_USAGE_KEYS: Record<string, string> = {
  '1.3.6.1.5.5.7.3.1': 'serverAuth',
  '1.3.6.1.5.5.7.3.2': 'clientAuth',
  '1.3.6.1.5.5.7.3.3': 'codeSigning',
  '1.3.6.1.5.5.7.3.4': 'emailProtection',
  '1.3.6.1.5.5.7.3.8': 'timeStamping',
  '1.3.6.1.5.5.7.3.9': 'ocspSigning',
  '2.5.29.37.0': 'anyExtendedKeyUsage',
  '1.3.6.1.4.1.311.10.3.3': 'microsoftServerGatedCrypto',
  '1.3.6.1.4.1.311.10.3.4': 'microsoftEncryptedFileSystem',
};

/** 已知证书策略 OID -> 语言包尾段（`tools.ssl-certificate-checker.certificatePolicies.<key>`） */
export const CERTIFICATE_POLICY_KEYS: Record<string, string> = {
  '2.23.140.1.1': 'ev',
  '2.23.140.1.2.1': 'dv',
  '2.23.140.1.2.2': 'ov',
  '2.23.140.1.2.3': 'iv',
};

export type CertificateParseErrorCode = 'invalidPem' | 'parseFailed';

export class CertificateParseError extends Error {
  constructor(
    public readonly code: CertificateParseErrorCode,
    message?: string,
  ) {
    super(message ?? code);
    this.name = 'CertificateParseError';
  }
}

const PEM_BLOCK_RE = /-----BEGIN CERTIFICATE-----[\s\S]*?-----END CERTIFICATE-----/g;

/** 从任意文本中提取所有 PEM 证书块，允许前后夹杂私钥、说明等无关内容 */
export function extractPemBlocks(text: string): string[] {
  return text.match(PEM_BLOCK_RE) ?? [];
}

/** 兼容只粘贴了 Base64 正文（没有 -----BEGIN----- 包头）的情况 */
function wrapLooseBase64(text: string): string | null {
  const compact = text.replace(/\s+/g, '');
  if (compact.length < 64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(compact)) {
    return null;
  }

  const lines = compact.match(/.{1,64}/g) ?? [];
  return `-----BEGIN CERTIFICATE-----\n${lines.join('\n')}\n-----END CERTIFICATE-----`;
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function toDnEntries(name: x509.Name): DistinguishedNameEntry[] {
  const entries: DistinguishedNameEntry[] = [];

  for (const attribute of name.toJSON()) {
    for (const [key, values] of Object.entries(attribute)) {
      for (const value of values) {
        entries.push({ key, value });
      }
    }
  }

  return entries;
}

function formatHexBytes(bytes: ArrayBuffer | Uint8Array, separator = ':'): string {
  const array = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0').toUpperCase()).join(separator);
}

function formatKeyIdentifier(keyId: string | undefined): string | undefined {
  if (!keyId) {
    return undefined;
  }

  const normalized = keyId.replace(/[^0-9a-f]/gi, '').toUpperCase();
  return normalized.match(/.{2}/g)?.join(':') ?? normalized;
}

function normalizeKeyAlgorithm(name: string): string {
  switch (name) {
    case 'RSASSA-PKCS1-v1_5':
    case 'RSA-PSS':
    case 'RSA-OAEP':
      return 'RSA';
    default:
      return name;
  }
}

function formatSignatureAlgorithm(algorithm: x509.HashedAlgorithm): string {
  const key = normalizeKeyAlgorithm(algorithm.name);
  const hash = algorithm.hash?.name;
  return hash ? `${hash} with ${key}` : key;
}

function readPublicKey(cert: x509.X509Certificate): Pick<ParsedCertificate, 'publicKeyAlgorithm' | 'publicKeyBits' | 'publicKeyCurve'> {
  const algorithm = cert.publicKey.algorithm as Algorithm & {
    modulusLength?: number;
    namedCurve?: string;
  };

  return {
    publicKeyAlgorithm: normalizeKeyAlgorithm(algorithm.name),
    publicKeyBits: algorithm.modulusLength,
    publicKeyCurve: algorithm.namedCurve,
  };
}

function readSan(cert: x509.X509Certificate): SanGroups {
  const groups: SanGroups = { dns: [], ip: [], email: [], url: [], other: [] };

  try {
    const extension = cert.getExtension(x509.SubjectAlternativeNameExtension);
    for (const name of extension?.names.items ?? []) {
      switch (name.type) {
        case 'dns':
          groups.dns.push(name.value);
          break;
        case 'ip':
          groups.ip.push(name.value);
          break;
        case 'email':
          groups.email.push(name.value);
          break;
        case 'url':
          groups.url.push(name.value);
          break;
        default:
          groups.other.push(name.value);
      }
    }
  }
  catch {
    // 个别证书的 SAN 扩展可能无法解析，降级为空列表即可，不影响其余字段展示
  }

  return groups;
}

function readKeyUsages(cert: x509.X509Certificate): string[] {
  try {
    const extension = cert.getExtension(x509.KeyUsagesExtension);
    if (!extension) {
      return [];
    }

    return Object.entries(x509.KeyUsageFlags)
      .filter(([, value]) => typeof value === 'number')
      .filter(([, value]) => (extension.usages & (value as number)) === value)
      .map(([name]) => name);
  }
  catch {
    return [];
  }
}

function readExtendedKeyUsages(cert: x509.X509Certificate): string[] {
  try {
    return Array.from(cert.getExtension(x509.ExtendedKeyUsageExtension)?.usages ?? []).map(String);
  }
  catch {
    return [];
  }
}

function readCertificatePolicies(cert: x509.X509Certificate): string[] {
  try {
    return Array.from(cert.getExtension(x509.CertificatePolicyExtension)?.policies ?? []);
  }
  catch {
    return [];
  }
}

function readBasicConstraints(cert: x509.X509Certificate): BasicConstraints | null {
  try {
    const extension = cert.getExtension(x509.BasicConstraintsExtension);
    return extension ? { ca: extension.ca, pathLength: extension.pathLength } : null;
  }
  catch {
    return null;
  }
}

function readKeyIdentifier(type: 'subject' | 'authority', cert: x509.X509Certificate): string | undefined {
  try {
    const extension = type === 'subject'
      ? cert.getExtension(x509.SubjectKeyIdentifierExtension)
      : cert.getExtension(x509.AuthorityKeyIdentifierExtension);
    return formatKeyIdentifier(extension?.keyId);
  }
  catch {
    return undefined;
  }
}

function toParsedCertificate(cert: x509.X509Certificate, now: number): ParsedCertificate {
  const notBefore = cert.notBefore.getTime();
  const notAfter = cert.notAfter.getTime();
  const status: CertificateStatus = now > notAfter ? 'expired' : now < notBefore ? 'notYetValid' : 'valid';
  const basicConstraints = readBasicConstraints(cert);

  return {
    pem: cert.toString(),
    subject: cert.subject,
    subjectEntries: toDnEntries(cert.subjectName),
    issuer: cert.issuer,
    issuerEntries: toDnEntries(cert.issuerName),
    commonName: cert.subjectName.getField('CN')[0] ?? '',
    serialNumber: cert.serialNumber.toUpperCase(),
    notBefore,
    notAfter,
    signatureAlgorithm: formatSignatureAlgorithm(cert.signatureAlgorithm),
    ...readPublicKey(cert),
    san: readSan(cert),
    keyUsage: readKeyUsages(cert),
    extendedKeyUsage: readExtendedKeyUsages(cert),
    certificatePolicies: readCertificatePolicies(cert),
    basicConstraints,
    subjectKeyIdentifier: readKeyIdentifier('subject', cert),
    authorityKeyIdentifier: readKeyIdentifier('authority', cert),
    sha256Fingerprint: formatHexBytes(sha256(new Uint8Array(cert.rawData))),
    sha1Fingerprint: formatHexBytes(sha1(new Uint8Array(cert.rawData))),
    status,
    daysRemaining: Math.floor((notAfter - now) / 86_400_000),
    isCa: basicConstraints?.ca ?? false,
  };
}

/**
 * 解析一段可能包含多张证书的 PEM 文本。
 * 找不到证书块或任一证书非法时抛出 `CertificateParseError`。
 */
export function parseCertificates(text: string): ParsedCertificate[] {
  let blocks = extractPemBlocks(text);

  if (blocks.length === 0) {
    const wrapped = wrapLooseBase64(text);
    if (wrapped) {
      blocks = [wrapped];
    }
  }

  if (blocks.length === 0) {
    throw new CertificateParseError('invalidPem');
  }

  const now = Date.now();

  return blocks.map((block) => {
    try {
      return toParsedCertificate(new x509.X509Certificate(block), now);
    }
    catch (error) {
      throw new CertificateParseError('parseFailed', messageOf(error));
    }
  });
}

/** 把上传的二进制 DER 证书转成 PEM，方便统一走文本解析流程 */
export function derToPem(buffer: ArrayBuffer): string {
  return new x509.X509Certificate(buffer).toString();
}

export interface DomainMatch {
  matched: string | null;
  type: 'dns' | 'ip' | 'none';
}

/** 去掉协议、路径与端口，便于比较用户输入的域名 */
export function normalizeHostname(value: string): string {
  let host = value.trim().toLowerCase();
  host = host.replace(/^[a-z][a-z0-9+.-]*:\/\//, '');
  host = host.split('/')[0].split('?')[0].split('#')[0];

  const at = host.lastIndexOf('@');
  if (at !== -1) {
    host = host.slice(at + 1);
  }

  if (host.startsWith('[')) {
    const close = host.indexOf(']');
    return close === -1 ? host : host.slice(1, close);
  }

  if ((host.match(/:/g) ?? []).length === 1) {
    host = host.slice(0, host.indexOf(':'));
  }

  return host;
}

export function isIpAddress(value: string): boolean {
  return /^\d{1,3}(?:\.\d{1,3}){3}$/.test(value) || value.includes(':');
}

function matchesHostname(host: string, pattern: string): boolean {
  if (pattern === host) {
    return true;
  }

  // 通配符只覆盖一级子域名：*.example.com 匹配 api.example.com，不匹配 example.com 或 a.b.example.com
  if (!pattern.startsWith('*.')) {
    return false;
  }

  const suffix = pattern.slice(2);
  if (!host.endsWith(`.${suffix}`)) {
    return false;
  }

  const label = host.slice(0, host.length - suffix.length - 1);
  return label !== '' && !label.includes('.');
}

/** 检查证书是否覆盖某个域名 / IP；证书没有 SAN 时回退到 CN */
export function matchDomain(cert: ParsedCertificate, domain: string): DomainMatch {
  const host = normalizeHostname(domain);
  if (!host) {
    return { matched: null, type: 'none' };
  }

  if (isIpAddress(host)) {
    const matched = cert.san.ip.find(ip => normalizeHostname(ip) === host);
    return matched ? { matched, type: 'ip' } : { matched: null, type: 'none' };
  }

  const dnsNames = cert.san.dns.length > 0 ? cert.san.dns : (cert.commonName ? [cert.commonName] : []);
  const matched = dnsNames.find(name => matchesHostname(host, name.toLowerCase()));

  return matched ? { matched, type: 'dns' } : { matched: null, type: 'none' };
}