<script setup lang="ts">
import { IconCopy, IconRefresh } from '@tabler/icons-vue';
import {
  buildOtpAuthUri,
  generateBase32Secret,
  generateTotp,
  getCounter,
  getRemainingSeconds,
  isBase32,
  verifyTotp,
} from './otp-code-generator.service';
import type { TotpAlgorithm } from './otp-code-generator.service';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();

const secret = ref(generateBase32Secret());
const issuer = ref('Tools');
const account = ref('demo-user');
const digits = ref(6);
const period = ref(30);
const algorithm = ref<TotpAlgorithm>('SHA1');

const tokenInput = ref('');
const verifyResult = ref<'idle' | 'valid' | 'invalid' | 'error'>('idle');
const verifyMessage = ref('');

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

function verify() {
  if (!secretIsValid.value) {
    verifyResult.value = 'error';
    verifyMessage.value = t('tools.otp-code-generator.invalidSecret');
    return;
  }

  const token = tokenInput.value.trim();
  if (token === '') {
    verifyResult.value = 'error';
    verifyMessage.value = t('tools.otp-code-generator.emptyToken');
    return;
  }

  try {
    const isValid = verifyTotp({
      secret: secret.value,
      digits: digits.value,
      period: period.value,
      algorithm: algorithm.value,
      token,
      counter: counter.value,
      window: 1,
    });

    verifyResult.value = isValid ? 'valid' : 'invalid';
    verifyMessage.value = isValid
      ? t('tools.otp-code-generator.verifySuccess')
      : t('tools.otp-code-generator.verifyFailed');
  }
  catch {
    verifyResult.value = 'error';
    verifyMessage.value = t('tools.otp-code-generator.verifyError');
  }
}

watch([secret, digits, period, algorithm], () => {
  verifyResult.value = 'idle';
  verifyMessage.value = '';
});
</script>

<template>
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
        <div w-90px flex-shrink-0 text-right text-sm op-70>
          {{ $t('tools.otp-code-generator.expiresIn', { seconds: remainingSeconds }) }}
        </div>
      </div>
    </c-card>

    <c-card :title="$t('tools.otp-code-generator.uriCardTitle')">
      <TextareaCopyable :value="otpAuthUri" language="txt" copy-placement="outside" />
    </c-card>

    <c-card :title="$t('tools.otp-code-generator.verifyCardTitle')">
      <div flex items-end gap-2>
        <div flex-1>
          <c-input-text
            v-model:value="tokenInput"
            monospace
            raw-text
            :placeholder="$t('tools.otp-code-generator.tokenPlaceholder')"
            @keyup.enter="verify"
          />
        </div>
        <c-button type="primary" flex-shrink-0 @click="verify">
          {{ $t('tools.otp-code-generator.verifyButton') }}
        </c-button>
      </div>

      <div v-if="verifyMessage !== ''" mt-3 :class="{ 'text-green-600': verifyResult === 'valid', 'text-red-500': verifyResult !== 'valid' }">
        {{ verifyMessage }}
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
