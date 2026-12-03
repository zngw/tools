import { IconCalendarTime } from '@tabler/icons-vue';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.date-time-converter.title'),
  path: '/date-time-converter',
  description: translate('tools.date-time-converter.description'),
  keywords: ['日期', '时间', '时间戳', 'timestamp', 'unix', 'iso', 'rfc', 'utc', 'objectid', 'excel'],
  component: () => import('./date-time-converter.vue'),
  icon: IconCalendarTime,
  wide: true,
  createdAt: new Date('2026-12-03'),
});
