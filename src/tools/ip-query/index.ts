import { IconWorldSearch } from '@tabler/icons-vue';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.ip-query.title'),
  path: '/ip-query',
  description: translate('tools.ip-query.description'),
  keywords: ['ip', 'ipv4', 'ipv6', '查询', '归属地', '运营商', '地址', 'lookup', 'geo', 'location', 'isp', 'country', 'city', 'province'],
  component: () => import('./ip-query.vue'),
  icon: IconWorldSearch,
  redirectFrom: ['/ip'],
});