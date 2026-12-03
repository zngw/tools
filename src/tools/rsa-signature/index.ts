import { IconCertificate } from '@tabler/icons-vue';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.rsa-signature.title'),
  path: '/rsa-signature',
  description: translate('tools.rsa-signature.description'),
  keywords: ['rsa', '签名', '验签', '私钥', '公钥', 'sign', 'verify', 'sha256'],
  component: () => import('./rsa-signature.vue'),
  icon: IconCertificate,
  wide: true,
  createdAt: new Date('2026-12-03'),
});
