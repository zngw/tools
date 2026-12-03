import { IconLockKey } from '@tabler/icons-vue';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.aes-cipher.title'),
  path: '/aes-cipher',
  description: translate('tools.aes-cipher.description'),
  keywords: ['aes', '对称加密', '解密', 'cipher', 'cbc', 'gcm', 'pkcs7'],
  component: () => import('./aes-cipher.vue'),
  icon: IconLockKey,
  wide: true,
  createdAt: new Date('2026-12-03'),
});
