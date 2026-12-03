import { defineStore } from 'pinia';
import {
  IconBrandGithub,
  IconDice5,
  IconInfoCircle,
  IconMoonStars,
} from '@tabler/icons-vue';
import type { PaletteOption } from './command-palette.types';
import { useToolStore } from '@/tools/tools.store';
import { useFuzzySearch } from '@/composable/fuzzySearch';
import { useStyleStore } from '@/stores/style.store';
import { config } from '@/config';

export const useCommandPaletteStore = defineStore('command-palette', () => {
  const toolStore = useToolStore();
  const styleStore = useStyleStore();
  const router = useRouter();
  const { t } = useI18n();

  const searchPrompt = ref('');

  const githubUrl = config.links.github;

  // 选项文案用 computed 生成，切换语言时搜索结果与分组名会一起更新
  const searchOptions = computed<PaletteOption[]>(() => [
    ...toolStore.tools.map(tool => ({
      ...tool,
      to: tool.path,
      category: t('search.categories.tools'),
    })),
    {
      name: t('search.options.randomTool.name'),
      description: t('search.options.randomTool.description'),
      keywords: ['random', 'tool', 'pick', '随机', '工具'],
      action: () => {
        const tools = toolStore.tools;
        if (tools.length === 0) {
          return;
        }
        router.push(tools[Math.floor(Math.random() * tools.length)].path);
      },
      icon: IconDice5,
      category: t('search.categories.tools'),
      closeOnSelect: true,
    },
    {
      name: t('search.options.toggleDarkMode.name'),
      description: t('search.options.toggleDarkMode.description'),
      action: () => styleStore.toggleDark(),
      icon: IconMoonStars,
      keywords: ['theme', 'dark', 'light', 'mode', '主题', '深色', '浅色', '夜间'],
      category: t('search.categories.actions'),
    },
    {
      name: t('search.options.github.name'),
      description: t('search.options.github.description'),
      href: githubUrl,
      keywords: ['github', 'repo', 'repository', 'source', 'code', '源码', '仓库'],
      icon: IconBrandGithub,
      category: t('search.categories.external'),
    },
    {
      name: t('search.options.about.name'),
      description: t('search.options.about.description'),
      to: '/about',
      keywords: ['about', 'info', 'information', '关于', '介绍'],
      icon: IconInfoCircle,
      category: t('search.categories.pages'),
    },
  ]);

  const { searchResult } = useFuzzySearch({
    search: searchPrompt,
    data: searchOptions,
    options: {
      keys: [{ name: 'name', weight: 2 }, 'description', 'keywords', 'category'],
      threshold: 0.4,
      ignoreLocation: true,
    },
  });

  const optionsPerCategory = 5;

  // 按分类分组，每组最多展示 optionsPerCategory 条，避免结果过长
  const filteredSearchResult = computed<Record<string, PaletteOption[]>>(() => {
    const grouped: Record<string, PaletteOption[]> = {};

    for (const option of searchResult.value) {
      const list = grouped[option.category] ?? [];
      if (list.length >= optionsPerCategory) {
        continue;
      }
      list.push(option);
      grouped[option.category] = list;
    }

    return grouped;
  });

  return {
    searchPrompt,
    searchOptions,
    filteredSearchResult,
  };
});
