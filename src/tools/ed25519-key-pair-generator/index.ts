import { IconFingerprint } from '@tabler/icons-vue';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.ed25519-key-pair-generator.title'),
  path: '/ed25519-key-pair-generator',
  description: translate('tools.ed25519-key-pair-generator.description'),
  keywords: ['ed25519', '密钥对', '签名', 'curve25519', 'pem', 'keygen', 'sign'],
  component: () => import('./ed25519-key-pair-generator.vue'),
  icon: IconFingerprint,
  wide: true,
  createdAt: new Date('2026-12-03'),
});
