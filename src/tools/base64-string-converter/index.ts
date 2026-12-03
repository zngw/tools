import { IconBinary } from '@tabler/icons-vue';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.base64-string-converter.title'),
  path: '/base64-string-converter',
  description: translate('tools.base64-string-converter.description'),
  keywords: ['base64', '编码', '解码', '转换', 'encode', 'decode'],
  component: () => import('./base64-string-converter.vue'),
  icon: IconBinary,
  wide: true,
  redirectFrom: ['/base64'],
});
