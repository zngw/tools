import { IconSignature } from '@tabler/icons-vue';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.hmac-generator.title'),
  path: '/hmac-generator',
  description: translate('tools.hmac-generator.description'),
  keywords: ['hmac', '签名', '密钥', 'hash', 'mac', 'sha256', 'sha1', 'md5'],
  component: () => import('./hmac-generator.vue'),
  icon: IconSignature,
  createdAt: new Date('2026-12-03'),
});
