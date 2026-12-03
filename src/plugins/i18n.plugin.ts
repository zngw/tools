import { get } from '@vueuse/core';
import type { Plugin } from 'vue';
import { createI18n } from 'vue-i18n';

import en from '../../locales/en.json';
import zh from '../../locales/zh.json';

export const availableLocales = {
  zh: '中文',
  en: 'English',
} as const;

export type AppLocale = keyof typeof availableLocales;

/** 未匹配到浏览器/系统语言时的兜底语言 */
export const defaultLocale: AppLocale = 'zh';

/**
 * 每个工具可以在自己的目录下放 locales/zh.json、locales/en.json，
 * 这里自动发现并深合并进全局语言包，新增工具时无需改动公共语言文件。
 */
const toolLocaleFiles = import.meta.glob<{ default: Record<string, unknown> }>(
  '../tools/*/locales/*.json',
  { eager: true },
);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function deepMerge(target: Record<string, unknown>, source: Record<string, unknown>): Record<string, unknown> {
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

/** 深拷贝，避免合并时改写导入的 JSON 模块本身 */
function clone<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map(item => clone(item)) as unknown as T;
  }

  if (isRecord(value)) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, clone(v)])) as T;
  }

  return value;
}

const toolMessages: Record<AppLocale, Record<string, unknown>> = { zh: {}, en: {} };

for (const [path, module] of Object.entries(toolLocaleFiles)) {
  const locale = path.match(/([a-z]{2})\.json$/)?.[1];
  if (locale && locale in toolMessages) {
    deepMerge(toolMessages[locale as AppLocale], module.default ?? {});
  }
}

export function isSupportedLocale(value: unknown): value is AppLocale {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(availableLocales, value);
}

/**
 * 按浏览器/系统语言挑选初始语言：
 * 依次取 navigator.languages 与 navigator.language 的主语言子标签（如 zh-CN -> zh、en-US -> en），
 * 命中受支持的语言则使用它，都不匹配时回退到默认语言（中文）。
 */
export function detectBrowserLocale(): AppLocale {
  if (typeof navigator === 'undefined') {
    return defaultLocale;
  }

  const candidates = [...(navigator.languages ?? []), navigator.language].filter((tag): tag is string => Boolean(tag));

  for (const candidate of candidates) {
    const base = candidate.toLowerCase().split('-')[0];
    if (isSupportedLocale(base)) {
      return base;
    }
  }

  return defaultLocale;
}

const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: detectBrowserLocale(),
  fallbackLocale: defaultLocale,
  messages: {
    zh: deepMerge(clone(zh) as Record<string, unknown>, toolMessages.zh) as typeof zh,
    en: deepMerge(clone(en) as Record<string, unknown>, toolMessages.en) as typeof en,
  },
});

export const i18nPlugin: Plugin = {
  install: app => {
    app.use(i18n);
  },
};

/**
 * 在非组件环境（如工具注册表）中取文案：
 * key 不存在时原样返回 key，作为回退显示。
 */
export const translate = function (localeKey: string) {
  const hasKey = i18n.global.te(localeKey, get(i18n.global.locale));
  return hasKey ? i18n.global.t(localeKey) : localeKey;
};

export default i18n;
