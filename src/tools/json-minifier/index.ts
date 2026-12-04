import { IconArrowsMinimize } from '@tabler/icons-vue';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.json-minifier.title'),
  path: '/json-minifier',
  description: translate('tools.json-minifier.description'),
  keywords: ['json', '压缩', 'minify', 'compress', '格式化', '去掉空白', 'single line'],
  component: () => import('./json-minifier.vue'),
  icon: IconArrowsMinimize,
  wide: true,
});