<script setup lang="ts">
import { IconCopy, IconRefresh } from '@tabler/icons-vue';
import {
  buildOtpAuthUri,
  generateBase32Secret,
  generateTotp,
  getCounter,
  getRemainingSeconds,
  isBase32,
} from './otp-code-generator.service';
import type { TotpAlgorithm } from './otp-code-generator.service';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();

const secret = ref(generateBase32Secret());
const issuer = ref('');
const account = ref('');
const digits = ref(6);
const period = ref(30);
const algorithm = ref<TotpAlgorithm>('SHA1');

const now = ref(Date.now());
useIntervalFn(() => {
  now.value = Date.now();
}, 1000);

const digitsOptions = computed(() => [
  { label: t('tools.otp-code-generator.digits6'), value: 6 },
  { label: t('tools.otp-code-generator.digits7'), value: 7 },
  { label: t('tools.otp-code-generator.digits8'), value: 8 },
]);

const periodOptions = computed(() => [
  { label: t('tools.otp-code-generator.period30'), value: 30 },
  { label: t('tools.otp-code-generator.period60'), value: 60 },
]);

const algorithmOptions = computed(() => [
  { label: t('tools.otp-code-generator.algorithmSha1'), value: 'SHA1' as TotpAlgorithm },
  { label: t('tools.otp-code-generator.algorithmSha256'), value: 'SHA256' as TotpAlgorithm },
  { label: t('tools.otp-code-generator.algorithmSha512'), value: 'SHA512' as TotpAlgorithm },
]);

const secretIsValid = computed(() => isBase32(secret.value));
const counter = computed(() => getCounter(now.value, period.value));

const currentToken = computed(() => {
  if (!secretIsValid.value) {
    return '';
  }

  try {
    return generateTotp({
      secret: secret.value,
      digits: digits.value,
      period: period.value,
      algorithm: algorithm.value,
      counter: counter.value,
    });
  }
  catch {
    return '';
  }
});

// 每 3 位一组，方便口头传达或对照手机验证码
const groupedToken = computed(() => currentToken.value.replace(/(\d{3})(?=\d)/g, '$1 '));
const remainingSeconds = computed(() => getRemainingSeconds(now.value, period.value));
const progressPercentage = computed(() => Math.round((remainingSeconds.value / period.value) * 100));

const otpAuthUri = computed(() => {
  if (!secretIsValid.value) {
    return '';
  }

  return buildOtpAuthUri({
    secret: secret.value,
    issuer: issuer.value,
    account: account.value,
    algorithm: algorithm.value,
    digits: digits.value,
    period: period.value,
  });
});

const { copy } = useCopy({ source: currentToken });

function regenerateSecret() {
  secret.value = generateBase32Secret();
}
</script>

<template>
  <div class="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
    <div flex flex-col gap-4>
      <c-card :title="$t('tools.otp-code-generator.formCardTitle')">
        <c-input-text v-model:value="secret" monospace raw-text :label="$t('tools.otp-code-generator.secretLabel')" :placeholder="$t('tools.otp-code-generator.secretPlaceholder')">
          <template #suffix>
            <c-tooltip :tooltip="$t('tools.otp-code-generator.randomSecretButton')" position="left">
              <c-button circle variant="text" size="small" @click="regenerateSecret">
                <IconRefresh size="18" />
              </c-button>
            </c-tooltip>
          </template>
        </c-input-text>

        <div v-if="!secretIsValid" mt-2 text-red-500>
          {{ $t('tools.otp-code-generator.invalidSecret') }}
        </div>

        <div class="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <c-input-text v-model:value="issuer" :label="$t('tools.otp-code-generator.issuerLabel')" :placeholder="$t('tools.otp-code-generator.issuerPlaceholder')" />
          <c-input-text v-model:value="account" :label="$t('tools.otp-code-generator.accountLabel')" :placeholder="$t('tools.otp-code-generator.accountPlaceholder')" />
        </div>

        <div class="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <c-select v-model:value="digits" :label="$t('tools.otp-code-generator.digitsLabel')" :options="digitsOptions" />
          <c-select v-model:value="period" :label="$t('tools.otp-code-generator.periodLabel')" :options="periodOptions" />
          <c-select v-model:value="algorithm" :label="$t('tools.otp-code-generator.algorithmLabel')" :options="algorithmOptions" />
        </div>
      </c-card>

      <c-card :title="$t('tools.otp-code-generator.tokenCardTitle')">
        <div flex flex-col items-center gap-3>
          <div text-center font-mono text-40px font-600 tracking-4px>
            {{ groupedToken }}
          </div>

          <c-button size="small" :disabled="currentToken === ''" @click="copy()">
            <IconCopy size="18" />
            {{ $t('tools.otp-code-generator.copyButton') }}
          </c-button>
        </div>

        <div mt-4 flex items-center gap-3>
          <n-progress class="flex-1" type="line" :percentage="progressPercentage" :show-indicator="false" />
          <div w-110px flex-shrink-0 whitespace-nowrap text-right text-sm op-70>
            {{ $t('tools.otp-code-generator.expiresIn', { seconds: remainingSeconds }) }}
          </div>
        </div>
      </c-card>
    </div>

    <c-card :title="$t('tools.otp-code-generator.qrCardTitle')">
      <div flex flex-col gap-4>
        <template v-if="otpAuthUri">
          <TextareaCopyable :value="otpAuthUri" language="txt" wrap />
          <div flex justify-center>
            <n-qr-code :value="otpAuthUri" :size="240" :padding="12" style="box-sizing: content-box" />
          </div>
        </template>
        <div v-else text-center text-13px op-60>
          {{ $t('tools.otp-code-generator.qrPlaceholder') }}
        </div>
      </div>
    </c-card>
  </div>
</template>

<style lang="less" scoped>
.n-progress {
  ::v-deep(.n-progress-graph-line-fill) {
    transition-duration: 0.2s !important;
  }
}
</style>
