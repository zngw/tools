import { IconWorld } from '@tabler/icons-vue';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.url-encoder.title'),
  path: '/url-encoder',
  description: translate('tools.url-encoder.description'),
  keywords: ['url', '编码', '解码', 'encode', 'decode', 'percent', 'uri', 'query'],
  component: () => import('./url-encoder.vue'),
  icon: IconWorld,
  wide: true,
  createdAt: new Date('2026-12-03'),
});
