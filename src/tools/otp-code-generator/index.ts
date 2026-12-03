import { IconNumbers } from '@tabler/icons-vue';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.otp-code-generator.title'),
  path: '/otp-code-generator',
  description: translate('tools.otp-code-generator.description'),
  keywords: ['otp', 'totp', '动态口令', '两步验证', '2fa', '验证器', 'authenticator', 'google auth'],
  component: () => import('./otp-code-generator.vue'),
  icon: IconNumbers,
  createdAt: new Date('2026-12-03'),
});
