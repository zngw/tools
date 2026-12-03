import { IconLockOpen } from '@tabler/icons-vue';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.rsa-cipher.title'),
  path: '/rsa-cipher',
  description: translate('tools.rsa-cipher.description'),
  keywords: ['rsa', '公钥', '私钥', '加密', '解密', 'pem', 'pkcs1', 'oaep'],
  component: () => import('./rsa-cipher.vue'),
  icon: IconLockOpen,
  wide: true,
  createdAt: new Date('2026-12-03'),
});
