<script setup lang="ts">
import type {
  RsaCipherCharset,
  RsaCipherErrorCode,
  RsaCipherMode,
  RsaCipherPadding,
  RsaCipherOutputFormat,
} from './rsa-cipher.service';
import TextareaCopyable from '../../components/TextareaCopyable.vue';
import { RsaCipherError, rsaDecrypt, rsaEncrypt } from './rsa-cipher.service';

const { t } = useI18n();

const keyPem = ref('');
const content = ref('');
const charset = ref<RsaCipherCharset>('utf-8');
const mode = ref<RsaCipherMode>('segmented');
const padding = ref<RsaCipherPadding>('pkcs1');
const outputFormat = ref<RsaCipherOutputFormat>('base64');

const result = ref('');
const errorCode = ref<RsaCipherErrorCode | null>(null);

// 选项文案走语言包，切换语言时自动更新
const charsetOptions = computed(() => [
  { label: t('tools.rsa-cipher.charsetUtf8'), value: 'utf-8' },
  { label: t('tools.rsa-cipher.charsetGbk'), value: 'gbk' },
  { label: t('tools.rsa-cipher.charsetIso88591'), value: 'iso-8859-1' },
]);

const modeOptions = computed(() => [
  { label: t('tools.rsa-cipher.modeNormal'), value: 'normal' },
  { label: t('tools.rsa-cipher.modeSegmented'), value: 'segmented' },
]);

const paddingOptions = computed(() => [
  { label: t('tools.rsa-cipher.paddingPkcs1'), value: 'pkcs1' },
  { label: t('tools.rsa-cipher.paddingOaep'), value: 'oaep' },
]);

const outputFormatOptions = computed(() => [
  { label: t('tools.rsa-cipher.outputBase64'), value: 'base64' },
  { label: t('tools.rsa-cipher.outputHex'), value: 'hex' },
]);

const outputText = computed(() =>
  errorCode.value ? t(`tools.rsa-cipher.errors.${errorCode.value}`) : result.value,
);

function buildParams() {
  return {
    keyPem: keyPem.value,
    content: content.value,
    charset: charset.value,
    mode: mode.value,
    padding: padding.value,
    outputFormat: outputFormat.value,
  };
}

function run(action: (params: ReturnType<typeof buildParams>) => string, fallback: RsaCipherErrorCode) {
  errorCode.value = null;
  result.value = '';
  try {
    result.value = action(buildParams());
  }
  catch (error) {
    errorCode.value = error instanceof RsaCipherError ? error.code : fallback;
  }
}

function handleEncrypt() {
  run(rsaEncrypt, 'encryptFailed');
}

function handleDecrypt() {
  run(rsaDecrypt, 'decryptFailed');
}
</script>

<template>
  <div w-full>
    <div flex flex-col items-stretch gap-4 lg:flex-row>
      <div min-w-0 flex flex-1 flex-col gap-4>
        <c-input-text
          v-model:value="keyPem"
          multiline
          raw-text
          monospace
          :rows="6"
          :label="$t('tools.rsa-cipher.keyLabel')"
          :placeholder="$t('tools.rsa-cipher.keyPlaceholder')"
        />

        <c-input-text
          v-model:value="content"
          multiline
          raw-text
          :rows="10"
          :label="$t('tools.rsa-cipher.contentLabel')"
          :placeholder="$t('tools.rsa-cipher.contentPlaceholder')"
        />
      </div>

      <div w-full flex flex-col gap-3 lg:w-190px>
        <c-select
          v-model:value="charset"
          :clearable="false"
          :label="$t('tools.rsa-cipher.charsetLabel')"
          :options="charsetOptions"
        />
        <c-select
          v-model:value="mode"
          :clearable="false"
          :label="$t('tools.rsa-cipher.modeLabel')"
          :options="modeOptions"
        />
        <c-select
          v-model:value="padding"
          :clearable="false"
          :label="$t('tools.rsa-cipher.paddingLabel')"
          :options="paddingOptions"
        />
        <c-select
          v-model:value="outputFormat"
          :clearable="false"
          :label="$t('tools.rsa-cipher.outputFormatLabel')"
          :options="outputFormatOptions"
        />

        <div mt-auto flex flex-col gap-2>
          <c-button type="primary" @click="handleEncrypt">
            {{ $t('tools.rsa-cipher.encryptButton') }}
          </c-button>
          <c-button type="warning" @click="handleDecrypt">
            {{ $t('tools.rsa-cipher.decryptButton') }}
          </c-button>
        </div>
      </div>

      <div min-w-0 flex flex-1 flex-col>
        <div mb-5px>
          {{ $t('tools.rsa-cipher.outputLabel') }}
        </div>
        <n-alert v-if="errorCode" type="error">
          {{ outputText }}
        </n-alert>
        <TextareaCopyable v-else :value="outputText" language="txt" />
      </div>
    </div>

    <div mt-4 text-13px op-70>
      {{ $t('tools.rsa-cipher.hint') }}
    </div>
  </div>
</template>
