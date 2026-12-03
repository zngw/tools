import { IconBraces } from '@tabler/icons-vue';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.jwt-parser.title'),
  path: '/jwt-parser',
  description: translate('tools.jwt-parser.description'),
  keywords: ['jwt', 'token', '解析', 'decode', 'header', 'payload', 'claim', 'bearer'],
  component: () => import('./jwt-parser.vue'),
  icon: IconBraces,
  wide: true,
  createdAt: new Date('2026-12-03'),
});
