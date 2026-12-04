import { IconCertificate } from '@tabler/icons-vue';
import { defineTool } from '../tool';
import { translate } from '@/plugins/i18n.plugin';

export const tool = defineTool({
  name: translate('tools.ssl-certificate-checker.title'),
  path: '/ssl-certificate-checker',
  description: translate('tools.ssl-certificate-checker.description'),
  keywords: ['ssl', 'tls', 'certificate', 'cert', '证书', '检测', '解析', 'pem', 'crt', 'cer', 'der', 'x509', '域名', '指纹', 'fingerprint'],
  component: () => import('./ssl-certificate-checker.vue'),
  icon: IconCertificate,
  wide: true,
});