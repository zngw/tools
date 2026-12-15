// 构建前生成 RSS 与站点地图：
// - 输出到 public/，Vite 构建时会自动复制到 dist/；
// - 工具列表与标题来自 src/tools 注册表和 locales 语言包，新增工具后无需手动维护；
// - 站点绝对地址用 SITE_URL 配置，末尾不要带 /。
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = fileURLToPath(new URL('..', import.meta.url));
const toolsDir = join(rootDir, 'src', 'tools');
const publicDir = join(rootDir, 'public');

function readEnvFile(filePath) {
  if (!existsSync(filePath)) {
    return {};
  }

  const result = {};
  for (const line of readFileSync(filePath, 'utf8').split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith('#')) {
      continue;
    }

    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)\s*$/);
    if (!match) {
      continue;
    }

    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"'))
      || (value.startsWith('\'') && value.endsWith('\''))
    ) {
      value = value.slice(1, -1);
    }
    result[match[1]] = value;
  }

  return result;
}

function readJson(filePath) {
  try {
    return JSON.parse(readFileSync(filePath, 'utf8'));
  }
  catch {
    return {};
  }
}

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function deepMerge(target, source) {
  for (const [key, value] of Object.entries(source)) {
    const existing = target[key];
    if (isRecord(existing) && isRecord(value)) {
      deepMerge(existing, value);
    }
    else {
      target[key] = value;
    }
  }
  return target;
}

function getByPath(object, path) {
  return path
    .split('.')
    .reduce((current, key) => (isRecord(current) ? current[key] : undefined), object);
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// 与 vite.config.ts 的读取顺序一致：后加载的 .env 文件覆盖前面的，平台注入的进程变量优先级最高。
const ENV_FILES = ['.env', '.env.local', '.env.production', '.env.production.local'];
const DEFAULT_SITE_URL = 'https://tools.zengwu.com.cn';

const fileEnv = {};
let siteUrlSource = '';
for (const name of ENV_FILES) {
  const parsed = readEnvFile(join(rootDir, name));
  Object.assign(fileEnv, parsed);
  if (parsed.SITE_URL || parsed.VITE_SITE_URL) {
    siteUrlSource = name;
  }
}

const env = { ...fileEnv, ...process.env };
if (process.env.SITE_URL || process.env.VITE_SITE_URL) {
  siteUrlSource = '进程环境变量（平台构建变量 / 命令行）';
}

const siteUrl = (env.SITE_URL || env.VITE_SITE_URL || DEFAULT_SITE_URL)
  .trim()
  .replace(/\/+$/, '');

// rss.xml / sitemap.xml 是构建产物，只在 pnpm build 时生成。
// 平台上的运行时变量不参与构建，改完构建变量也必须重新部署才会重新生成文件，
// 因此这里把「用了默认值」明确提示出来，避免线上一直是旧地址却看不出来。
if (!env.SITE_URL && !env.VITE_SITE_URL) {
  siteUrlSource = '默认值';
  console.warn(
    [
      `[generate-feeds] 未检测到 SITE_URL，rss.xml / sitemap.xml 将使用默认站点地址 ${DEFAULT_SITE_URL}。`,
      '  本地：在 .env 中设置 SITE_URL=https://你的域名（子路径部署要带上子路径，末尾不要带 /）。',
      '  平台：必须放在「构建变量」中（Cloudflare Workers Builds 为 Settings → Build → Build variables and secrets，',
      '  不是运行时的 Variables and Secrets），并且改完变量后要重新触发一次构建，否则线上仍是旧文件。',
    ].join('\n'),
  );
}

if (!/^https?:\/\//i.test(siteUrl)) {
  throw new Error(`SITE_URL must start with http:// or https://, got: ${siteUrl}`);
}

// 合并公共语言包与各工具目录下的语言包，key 形如 tools.<path>.title。
const messages = { zh: {}, en: {} };
for (const locale of Object.keys(messages)) {
  deepMerge(messages[locale], readJson(join(rootDir, 'locales', `${locale}.json`)));
}

const toolEntries = readdirSync(toolsDir, { withFileTypes: true })
  .filter(entry => entry.isDirectory())
  .map((entry) => {
    for (const locale of Object.keys(messages)) {
      const filePath = join(toolsDir, entry.name, 'locales', `${locale}.json`);
      if (existsSync(filePath)) {
        deepMerge(messages[locale], readJson(filePath));
      }
    }
    return entry.name;
  });

// 按 src/tools/index.ts 的注册顺序输出，避免每次构建顺序变化。
const registrySource = readFileSync(join(toolsDir, 'index.ts'), 'utf8');
const registeredDirs = [...registrySource.matchAll(/from\s+['"]\.\/([^'"]+)['"]/g)]
  .map(match => match[1])
  .filter(name => toolEntries.includes(name));
const dirs = registeredDirs.length > 0 ? registeredDirs : toolEntries;

const tools = [];
for (const dir of dirs) {
  const indexPath = join(toolsDir, dir, 'index.ts');
  if (!existsSync(indexPath)) {
    continue;
  }

  const source = readFileSync(indexPath, 'utf8');
  const pathMatch = source.match(/path:\s*['"]([^'"]+)['"]/);
  if (!pathMatch) {
    continue;
  }

  const toolPath = pathMatch[1].startsWith('/') ? pathMatch[1] : `/${pathMatch[1]}`;
  const key = toolPath.replace(/^\/+|\/+$/g, '');
  const title = getByPath(messages.zh, `tools.${key}.title`)
    ?? getByPath(messages.en, `tools.${key}.title`)
    ?? key;
  const description = getByPath(messages.zh, `tools.${key}.description`)
    ?? getByPath(messages.en, `tools.${key}.description`)
    ?? '';

  tools.push({
    path: toolPath,
    title: String(title),
    description: String(description),
  });
}

const now = new Date();
const lastBuildDate = now.toUTCString();
const lastMod = now.toISOString().slice(0, 10);

const sitemapEntries = [
  { path: '/', priority: '1.0' },
  { path: '/about', priority: '0.5' },
  ...tools.map(tool => ({ path: tool.path, priority: '0.8' })),
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map(
    entry => `  <url>
    <loc>${escapeXml(`${siteUrl}${entry.path}`)}</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${entry.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;

const rssItems = tools
  .map(
    tool => `    <item>
      <title>${escapeXml(tool.title)}</title>
      <link>${escapeXml(`${siteUrl}${tool.path}`)}</link>
      <guid isPermaLink="true">${escapeXml(`${siteUrl}${tool.path}`)}</guid>
      <description>${escapeXml(tool.description)}</description>
      <pubDate>${lastBuildDate}</pubDate>
    </item>`,
  )
  .join('\n');

const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Z-TOOLS - 开发者在线工具箱</title>
    <link>${escapeXml(`${siteUrl}/`)}</link>
    <description>开发者在线工具箱，收录 Crypto、Converter、Web 等常用工具。</description>
    <language>zh-CN</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <generator>Z-TOOLS</generator>
${rssItems}
  </channel>
</rss>
`;

mkdirSync(publicDir, { recursive: true });
writeFileSync(join(publicDir, 'sitemap.xml'), sitemap, 'utf8');
writeFileSync(join(publicDir, 'rss.xml'), rss, 'utf8');

console.log(
  `Generated sitemap.xml (${sitemapEntries.length} URLs) and rss.xml (${tools.length} items) for ${siteUrl}`
  + ` (SITE_URL 来源：${siteUrlSource})`,
);