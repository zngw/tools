import { IconFileCheck } from '@tabler/icons-vue';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.data-format-validator.title'),
  path: '/data-format-validator',
  description: translate('tools.data-format-validator.description'),
  keywords: ['json', 'yaml', 'yml', 'toml', '验证', '校验', 'validate', '美化', 'format', 'beautify', 'lint'],
  component: () => import('./data-format-validator.vue'),
  icon: IconFileCheck,
  wide: true,
});