import { IconId } from '@tabler/icons-vue';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.rsa-key-pair-generator.title'),
  path: '/rsa-key-pair-generator',
  description: translate('tools.rsa-key-pair-generator.description'),
  keywords: ['rsa', '密钥对', '生成', 'pem', 'public key', 'private key', 'keygen'],
  component: () => import('./rsa-key-pair-generator.vue'),
  icon: IconId,
  wide: true,
  createdAt: new Date('2026-12-03'),
});
