import { IconTransform } from '@tabler/icons-vue';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.data-format-converter.title'),
  path: '/data-format-converter',
  description: translate('tools.data-format-converter.description'),
  keywords: ['json', 'yaml', 'yml', 'toml', '转换', 'convert', 'config', '配置'],
  component: () => import('./data-format-converter.vue'),
  icon: IconTransform,
  wide: true,
});