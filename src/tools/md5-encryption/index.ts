import { IconHash } from '@tabler/icons-vue';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.md5-encryption.title'),
  path: '/md5-encryption',
  description: translate('tools.md5-encryption.description'),
  keywords: ['md5', '加密', '哈希', '摘要', 'hash', 'digest', 'checksum'],
  component: () => import('./md5-encryption.vue'),
  icon: IconHash,
  wide: true,
  createdAt: new Date('2026-12-03'),
});
