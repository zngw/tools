import { type MaybeRef, get, useStorage } from '@vueuse/core';
import { defineStore } from 'pinia';
import type { Ref } from 'vue';
import type { Tool, ToolCategory, ToolWithCategory } from './tools.types';
import { toolsWithCategory } from './index';

export const useToolStore = defineStore('tools', () => {
  const favoriteToolsName = useStorage('favoriteToolsName', []) as Ref<string[]>;
  const { t } = useI18n();

  // 工具名、描述与分类在展示层做国际化翻译：
  // key 为 `tools.<工具路径去掉斜杠>.title` / `.description` / `tools.categories.<分类名小写>`，
  // 找不到翻译时回退为注册表中声明的默认文案。
  const tools = computed<ToolWithCategory[]>(() =>
    toolsWithCategory.map(tool => {
      const toolI18nKey = tool.path.replace(/\//g, '');

      return {
        ...tool,
        name: t(`tools.${toolI18nKey}.title`, tool.name),
        description: t(`tools.${toolI18nKey}.description`, tool.description),
        category: t(`tools.categories.${tool.category.toLowerCase()}`, tool.category),
      };
    }),
  );

  const toolsByCategory = computed<ToolCategory[]>(() => {
    const grouped = new Map<string, ToolWithCategory[]>();
    for (const tool of tools.value) {
      const list = grouped.get(tool.category) ?? [];
      list.push(tool);
      grouped.set(tool.category, list);
    }
    return [...grouped.entries()].map(([name, components]) => ({ name, components }));
  });

  const favoriteTools = computed(() => {
    return favoriteToolsName.value
      .map(favoriteName => tools.value.find(({ name, path }) => name === favoriteName || path === favoriteName))
      .filter(Boolean) as ToolWithCategory[]; // cast because .filter(Boolean) does not remove undefined from type
  });

  return {
    tools,
    favoriteTools,
    toolsByCategory,
    newTools: computed(() => tools.value.filter(({ isNew }) => isNew)),

    addToolToFavorites({ tool }: { tool: MaybeRef<Tool> }) {
      const toolPath = get(tool).path;
      if (toolPath) {
        favoriteToolsName.value.push(toolPath);
      }
    },

    removeToolFromFavorites({ tool }: { tool: MaybeRef<Tool> }) {
      const currentTool = get(tool);
      favoriteToolsName.value = favoriteToolsName.value.filter(
        name => currentTool.name !== name && currentTool.path !== name,
      );
    },

    isToolFavorite({ tool }: { tool: MaybeRef<Tool> }) {
      return (
        favoriteToolsName.value.includes(get(tool).name) || favoriteToolsName.value.includes(get(tool).path)
      );
    },
  };
});
