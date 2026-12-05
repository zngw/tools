import { IconWorldWww } from '@tabler/icons-vue';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.http-request.title'),
  path: '/http-request',
  description: translate('tools.http-request.description'),
  keywords: ['http', 'https', 'get', 'post', 'put', 'patch', 'delete', 'api', 'rest', 'fetch', 'curl', 'cors', '接口', '请求', '测试'],
  component: () => import('./http-request.vue'),
  icon: IconWorldWww,
  wide: true,
});