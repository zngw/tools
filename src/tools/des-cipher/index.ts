import { IconLockAccess } from '@tabler/icons-vue';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.des-cipher.title'),
  path: '/des-cipher',
  description: translate('tools.des-cipher.description'),
  keywords: ['des', '3des', 'tripledes', '对称加密', '解密', 'cipher', 'ecb', 'cbc'],
  component: () => import('./des-cipher.vue'),
  icon: IconLockAccess,
  wide: true,
  createdAt: new Date('2026-12-03'),
});
