<script setup lang="ts">
import {
  IconCertificate,
  IconCircleCheck,
  IconFileUpload,
  IconTrash,
} from '@tabler/icons-vue';
import TextareaCopyable from '@/components/TextareaCopyable.vue';
import { useCopy } from '@/composable/copy';
import type { CertificateStatus, ParsedCertificate } from './ssl-certificate-checker.service';
import {
  CERTIFICATE_POLICY_KEYS,
  CertificateParseError,
  EXTENDED_KEY_USAGE_KEYS,
  derToPem,
  matchDomain,
  normalizeHostname,
  parseCertificates,
} from './ssl-certificate-checker.service';

const { t, te } = useI18n();

const opensslCommand = 'openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null | openssl x509 -outform PEM';
const { copy, isJustCopied } = useCopy({ source: () => opensslCommand });

const input = ref('');
const certificates = ref<ParsedCertificate[]>([]);
const parseError = ref('');
const selectedIndex = ref(0);
const domainInput = ref('');
const readingFile = ref(false);

const fileInput = ref<HTMLInputElement>();
let parseTimer: number | undefined;

const selected = computed<ParsedCertificate | null>(() => certificates.value[selectedIndex.value] ?? null);

const chainOptions = computed(() =>
  certificates.value.map((cert, index) => ({
    label: `${index + 1}. ${cert.commonName || cert.subject || t('tools.ssl-certificate-checker.unnamed')}`,
    value: index,
  })),
);

const domainMatch = computed(() => {
  const domain = normalizeHostname(domainInput.value);
  if (!selected.value || !domain) {
    return null;
  }

  return { domain, ...matchDomain(selected.value, domain) };
});

const overviewRows = computed(() => {
  const cert = selected.value;
  if (!cert) {
    return [];
  }

  return [
    { label: t('tools.ssl-certificate-checker.fields.subject'), value: cert.subject },
    { label: t('tools.ssl-certificate-checker.fields.issuer'), value: cert.issuer },
    { label: t('tools.ssl-certificate-checker.fields.commonName'), value: cert.commonName || '—', mono: true },
    { label: t('tools.ssl-certificate-checker.fields.serialNumber'), value: cert.serialNumber, mono: true },
    { label: t('tools.ssl-certificate-checker.fields.notBefore'), value: formatDate(cert.notBefore) },
    { label: t('tools.ssl-certificate-checker.fields.notAfter'), value: formatDate(cert.notAfter) },
    { label: t('tools.ssl-certificate-checker.fields.signatureAlgorithm'), value: cert.signatureAlgorithm },
    { label: t('tools.ssl-certificate-checker.fields.publicKey'), value: publicKeyText(cert) },
    {
      label: t('tools.ssl-certificate-checker.fields.basicConstraints'),
      value: cert.basicConstraints
        ? cert.basicConstraints.ca
          ? cert.basicConstraints.pathLength === undefined
            ? t('tools.ssl-certificate-checker.basicConstraints.ca')
            : t('tools.ssl-certificate-checker.basicConstraints.caPath', { n: cert.basicConstraints.pathLength })
          : t('tools.ssl-certificate-checker.basicConstraints.leaf')
        : '—',
    },
    { label: t('tools.ssl-certificate-checker.fields.subjectKeyIdentifier'), value: cert.subjectKeyIdentifier ?? '—', mono: true },
    { label: t('tools.ssl-certificate-checker.fields.authorityKeyIdentifier'), value: cert.authorityKeyIdentifier ?? '—', mono: true },
    { label: t('tools.ssl-certificate-checker.fields.sha256Fingerprint'), value: cert.sha256Fingerprint, mono: true },
    { label: t('tools.ssl-certificate-checker.fields.sha1Fingerprint'), value: cert.sha1Fingerprint, mono: true },
  ];
});

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  timeZoneName: 'short',
});

function formatDate(timestamp: number): string {
  return dateFormatter.format(new Date(timestamp));
}

function publicKeyText(cert: ParsedCertificate): string {
  const parts = [cert.publicKeyAlgorithm];
  if (cert.publicKeyBits) {
    parts.push(t('tools.ssl-certificate-checker.bits', { n: cert.publicKeyBits }));
  }
  else if (cert.publicKeyCurve) {
    parts.push(cert.publicKeyCurve);
  }
  return parts.join(' · ');
}

function statusType(status: CertificateStatus): 'success' | 'error' | 'warning' {
  if (status === 'valid') {
    return 'success';
  }
  return status === 'expired' ? 'error' : 'warning';
}

function statusText(cert: ParsedCertificate): string {
  if (cert.status === 'valid') {
    return t('tools.ssl-certificate-checker.status.valid');
  }
  return cert.status === 'expired'
    ? t('tools.ssl-certificate-checker.status.expired')
    : t('tools.ssl-certificate-checker.status.notYetValid');
}

function remainingText(cert: ParsedCertificate): string {
  if (cert.status === 'valid') {
    return cert.daysRemaining <= 0
      ? t('tools.ssl-certificate-checker.status.today')
      : t('tools.ssl-certificate-checker.status.validDays', { days: cert.daysRemaining });
  }

  const days = Math.abs(cert.daysRemaining);
  return cert.status === 'expired'
    ? t('tools.ssl-certificate-checker.status.expiredDays', { days })
    : t('tools.ssl-certificate-checker.status.startsIn', { days });
}

function keyUsageLabel(name: string): string {
  const key = `tools.ssl-certificate-checker.keyUsages.${name}`;
  return te(key) ? t(key) : name;
}

function extendedKeyUsageLabel(oid: string): string {
  const key = EXTENDED_KEY_USAGE_KEYS[oid];
  return key ? t(`tools.ssl-certificate-checker.extendedKeyUsages.${key}`) : oid;
}

function policyLabel(oid: string): string {
  const key = CERTIFICATE_POLICY_KEYS[oid];
  return key ? t(`tools.ssl-certificate-checker.certificatePolicies.${key}`) : oid;
}

function parseNow() {
  const source = input.value.trim();
  selectedIndex.value = 0;

  if (!source) {
    certificates.value = [];
    parseError.value = '';
    return;
  }

  try {
    certificates.value = parseCertificates(source);
    parseError.value = '';
  }
  catch (error) {
    certificates.value = [];
    parseError.value = error instanceof CertificateParseError && error.code === 'invalidPem'
      ? t('tools.ssl-certificate-checker.invalidPem')
      : (error instanceof Error ? error.message : String(error));
  }
}

watch(input, () => {
  window.clearTimeout(parseTimer);
  parseTimer = window.setTimeout(parseNow, 180);
});

onBeforeUnmount(() => window.clearTimeout(parseTimer));

function openFilePicker() {
  fileInput.value?.click();
}

async function onFileSelected(event: Event) {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  // 重置 value，保证下次还能选择同一个文件
  target.value = '';
  if (!file) {
    return;
  }

  readingFile.value = true;
  try {
    const buffer = await file.arrayBuffer();
    const text = new TextDecoder().decode(buffer);
    input.value = text.includes('-----BEGIN CERTIFICATE-----') ? text : derToPem(buffer);
    parseNow();
  }
  catch (error) {
    certificates.value = [];
    parseError.value = error instanceof Error ? error.message : String(error);
  }
  finally {
    readingFile.value = false;
  }
}

function clearAll() {
  input.value = '';
  certificates.value = [];
  parseError.value = '';
  domainInput.value = '';
  if (fileInput.value) {
    fileInput.value.value = '';
  }
}
</script>

<template>
  <div w-full flex flex-col gap-4>
    <c-card :title="$t('tools.ssl-certificate-checker.inputCardTitle')">
      <input
        ref="fileInput"
        type="file"
        class="hidden"
        accept=".pem,.crt,.cer,.der,.txt,application/x-pem-file,application/x-x509-ca-cert"
        @change="onFileSelected"
      >

      <div flex flex-wrap items-center gap-2>
        <c-button type="primary" :disabled="readingFile" @click="openFilePicker">
          <IconFileUpload size="18" />
          {{ $t('tools.ssl-certificate-checker.selectFile') }}
        </c-button>
        <c-button :disabled="!input && !certificates.length" @click="clearAll">
          <IconTrash size="18" />
          {{ $t('tools.ssl-certificate-checker.clearButton') }}
        </c-button>
      </div>

      <c-input-text
        v-model:value="input"
        mt-3
        multiline
        raw-text
        monospace
        :rows="14"
        :label="$t('tools.ssl-certificate-checker.inputLabel')"
        :placeholder="$t('tools.ssl-certificate-checker.inputPlaceholder')"
      />

      <div v-if="certificates.length > 1" mt-3 flex flex-wrap items-center gap-2>
        <span op-70>{{ $t('tools.ssl-certificate-checker.chainSelectLabel') }}</span>
        <c-select v-model:value="selectedIndex" class="w-320px" :options="chainOptions" :clearable="false" />
      </div>

      <n-alert
        v-if="parseError"
        mt-3
        type="error"
        :title="$t('tools.ssl-certificate-checker.invalid')"
      >
        <pre class="m-0 whitespace-pre-wrap break-words font-mono text-12px leading-relaxed">{{ parseError }}</pre>
      </n-alert>

      <div v-else-if="certificates.length" mt-3 flex items-center gap-1 text-13px text-green-600 dark:text-green-400>
        <IconCircleCheck size="16" />
        {{ $t('tools.ssl-certificate-checker.parsed', { count: certificates.length }) }}
      </div>
    </c-card>

    <template v-if="selected">
      <c-card :title="$t('tools.ssl-certificate-checker.overviewCardTitle')">
        <div flex flex-wrap items-center gap-2>
          <n-tag :type="statusType(selected.status)" round>
            {{ statusText(selected) }}
          </n-tag>
          <span text-13px op-70>{{ remainingText(selected) }}</span>
        </div>

        <div mt-3 flex flex-wrap items-center gap-2>
          <span text-13px op-70>{{ $t('tools.ssl-certificate-checker.domainLabel') }}</span>
          <c-input-text
            v-model:value="domainInput"
            class="max-w-320px"
            :placeholder="$t('tools.ssl-certificate-checker.domainPlaceholder')"
          />
          <n-tag
            v-if="domainMatch"
            :type="domainMatch.type === 'none' ? 'error' : 'success'"
            round
            size="small"
          >
            <template v-if="domainMatch.type === 'ip'">
              {{ $t('tools.ssl-certificate-checker.domainIpMatch', { name: domainMatch.matched }) }}
            </template>
            <template v-else-if="domainMatch.type === 'dns'">
              {{ $t('tools.ssl-certificate-checker.domainMatch', { name: domainMatch.matched }) }}
            </template>
            <template v-else>
              {{ $t('tools.ssl-certificate-checker.domainNotMatch') }}
            </template>
          </n-tag>
        </div>
        <div mt-1 text-12px op-60>
          {{ $t('tools.ssl-certificate-checker.domainHint') }}
        </div>

        <n-table mt-4 :single-line="false" size="small">
          <tbody>
            <tr v-for="row in overviewRows" :key="row.label">
              <td w-200px align-top font-bold>
                {{ row.label }}
              </td>
              <td :class="{ 'font-mono break-all': row.mono }" class="whitespace-pre-wrap break-all">
                {{ row.value }}
              </td>
            </tr>
          </tbody>
        </n-table>
      </c-card>

      <div class="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <c-card :title="$t('tools.ssl-certificate-checker.dnCardTitle')">
          <div text-13px font-bold op-80>
            {{ $t('tools.ssl-certificate-checker.fields.subject') }}
          </div>
          <div mt-1 flex flex-col gap-1>
            <div v-for="(entry, index) in selected.subjectEntries" :key="`s-${index}`" text-13px>
              <span font-mono font-bold>{{ entry.key }}</span>
              <span op-60> = </span>
              <span break-all>{{ entry.value }}</span>
            </div>
          </div>

          <n-divider />

          <div text-13px font-bold op-80>
            {{ $t('tools.ssl-certificate-checker.fields.issuer') }}
          </div>
          <div mt-1 flex flex-col gap-1>
            <div v-for="(entry, index) in selected.issuerEntries" :key="`i-${index}`" text-13px>
              <span font-mono font-bold>{{ entry.key }}</span>
              <span op-60> = </span>
              <span break-all>{{ entry.value }}</span>
            </div>
          </div>
        </c-card>

        <c-card :title="$t('tools.ssl-certificate-checker.sanCardTitle')">
          <template v-if="selected.san.dns.length || selected.san.ip.length || selected.san.email.length || selected.san.url.length || selected.san.other.length">
            <div v-if="selected.san.dns.length" mb-3>
              <div mb-1 text-12px op-60>{{ $t('tools.ssl-certificate-checker.sanTypes.dns') }}</div>
              <div flex flex-wrap gap-1>
                <n-tag v-for="name in selected.san.dns" :key="name" size="small" round type="info">{{ name }}</n-tag>
              </div>
            </div>
            <div v-if="selected.san.ip.length" mb-3>
              <div mb-1 text-12px op-60>{{ $t('tools.ssl-certificate-checker.sanTypes.ip') }}</div>
              <div flex flex-wrap gap-1>
                <n-tag v-for="name in selected.san.ip" :key="name" size="small" round type="info">{{ name }}</n-tag>
              </div>
            </div>
            <div v-if="selected.san.email.length" mb-3>
              <div mb-1 text-12px op-60>{{ $t('tools.ssl-certificate-checker.sanTypes.email') }}</div>
              <div flex flex-wrap gap-1>
                <n-tag v-for="name in selected.san.email" :key="name" size="small" round type="info">{{ name }}</n-tag>
              </div>
            </div>
            <div v-if="selected.san.url.length" mb-3>
              <div mb-1 text-12px op-60>{{ $t('tools.ssl-certificate-checker.sanTypes.url') }}</div>
              <div flex flex-wrap gap-1>
                <n-tag v-for="name in selected.san.url" :key="name" size="small" round type="info">{{ name }}</n-tag>
              </div>
            </div>
            <div v-if="selected.san.other.length">
              <div mb-1 text-12px op-60>{{ $t('tools.ssl-certificate-checker.sanTypes.other') }}</div>
              <div flex flex-wrap gap-1>
                <n-tag v-for="name in selected.san.other" :key="name" size="small" round>{{ name }}</n-tag>
              </div>
            </div>
          </template>
          <div v-else text-13px op-60>
            {{ $t('tools.ssl-certificate-checker.sanEmpty') }}
          </div>
        </c-card>
      </div>

      <c-card :title="$t('tools.ssl-certificate-checker.usageCardTitle')">
        <div text-13px font-bold op-80>
          {{ $t('tools.ssl-certificate-checker.fields.keyUsage') }}
        </div>
        <div mt-2 flex flex-wrap gap-1>
          <n-tag v-for="usage in selected.keyUsage" :key="usage" size="small" round type="info">
            {{ keyUsageLabel(usage) }}
          </n-tag>
          <span v-if="!selected.keyUsage.length" text-13px op-60>{{ $t('tools.ssl-certificate-checker.usageEmpty') }}</span>
        </div>

        <div mt-4 text-13px font-bold op-80>
          {{ $t('tools.ssl-certificate-checker.fields.extendedKeyUsage') }}
        </div>
        <div mt-2 flex flex-wrap gap-1>
          <n-tag v-for="usage in selected.extendedKeyUsage" :key="usage" size="small" round type="info">
            {{ extendedKeyUsageLabel(usage) }}
          </n-tag>
          <span v-if="!selected.extendedKeyUsage.length" text-13px op-60>{{ $t('tools.ssl-certificate-checker.usageEmpty') }}</span>
        </div>

        <div mt-4 text-13px font-bold op-80>
          {{ $t('tools.ssl-certificate-checker.fields.certificatePolicies') }}
        </div>
        <div mt-2 flex flex-wrap gap-1>
          <n-tag v-for="policy in selected.certificatePolicies" :key="policy" size="small" round>
            {{ policyLabel(policy) }}
          </n-tag>
          <span v-if="!selected.certificatePolicies.length" text-13px op-60>—</span>
        </div>
      </c-card>

      <c-card v-if="certificates.length > 1" :title="$t('tools.ssl-certificate-checker.chainCardTitle', { count: certificates.length })">
        <div flex flex-col gap-2>
          <div
            v-for="(cert, index) in certificates"
            :key="index"
            class="chain-item"
            :class="{ 'chain-item--active': index === selectedIndex }"
            @click="selectedIndex = index"
          >
            <div flex items-center gap-2>
              <n-tag size="small" round>{{ $t('tools.ssl-certificate-checker.chainItem', { index: index + 1 }) }}</n-tag>
              <span font-mono text-13px>{{ cert.commonName || cert.subject }}</span>
              <n-tag :type="statusType(cert.status)" size="small" round>
                {{ statusText(cert) }}
              </n-tag>
            </div>
            <div mt-1 text-12px op-60 break-all>
              {{ cert.issuer }}
            </div>
          </div>
        </div>
      </c-card>

      <c-card :title="$t('tools.ssl-certificate-checker.pemCardTitle')">
        <TextareaCopyable :value="selected.pem" language="txt" wrap />
      </c-card>
    </template>

    <c-card v-else-if="!input && !parseError">
      <div flex flex-col items-center justify-center gap-2 py-10 text-center op-60>
        <IconCertificate size="48" />
        <div>{{ $t('tools.ssl-certificate-checker.empty') }}</div>
      </div>
    </c-card>

    <c-card>
      <div text-13px op-70>
        {{ $t('tools.ssl-certificate-checker.hint') }}
      </div>
      <div mt-3 flex flex-wrap items-center gap-2>
        <code class="max-w-full whitespace-pre-wrap break-all rounded bg-black/5 px-2 py-1 font-mono text-12px dark:bg-white/10">{{ opensslCommand }}</code>
        <c-button size="small" @click="copy()">
          {{ isJustCopied ? $t('copy.copied') : $t('copy.copyToClipboard') }}
        </c-button>
      </div>
    </c-card>
  </div>
</template>

<style scoped>
.chain-item {
  border: 1px solid rgba(128, 128, 128, 0.25);
  border-radius: 4px;
  padding: 8px 12px;
  cursor: pointer;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.chain-item:hover {
  border-color: #2080f0;
}

.chain-item--active {
  border-color: #2080f0;
  background-color: rgba(32, 128, 240, 0.08);
}
</style>