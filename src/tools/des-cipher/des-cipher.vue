<script setup lang="ts">
import type { DesAlgorithm, DesCharset, DesCipherOptions, DesMode, DesOutputFormat, DesPadding } from './des-cipher.service';
import TextareaCopyable from '../../components/TextareaCopyable.vue';
import { desDecrypt, desEncrypt } from './des-cipher.service';

const { t } = useI18n();

type Action = 'encrypt' | 'decrypt';

const textKey = 'tools.des-cipher';

const input = ref('');
const key = ref('');
const iv = ref('');
const algorithm = ref<DesAlgorithm>('DES');
const mode = ref<DesMode>('ECB');
const padding = ref<DesPadding>('PKCS7');
const charset = ref<DesCharset>('UTF-8');
const outputFormat = ref<DesOutputFormat>('Base64');
const action = ref<Action>('encrypt');

// ECB 不使用 IV，输入框禁用并置灰
const isEcb = computed<boolean>(() => mode.value === 'ECB');

const algorithmOptions = computed(() => [
  { value: 'DES', label: t(`${textKey}.options.algorithm.des`) },
  { value: 'TripleDES', label: t(`${textKey}.options.algorithm.tripleDes`) },
]);

const modeOptions = computed(() => [
  { value: 'ECB', label: t(`${textKey}.options.mode.ECB`) },
  { value: 'CBC', label: t(`${textKey}.options.mode.CBC`) },
  { value: 'CFB', label: t(`${textKey}.options.mode.CFB`) },
  { value: 'OFB', label: t(`${textKey}.options.mode.OFB`) },
  { value: 'CTR', label: t(`${textKey}.options.mode.CTR`) },
]);

const paddingOptions = computed(() => [
  { value: 'PKCS7', label: t(`${textKey}.options.padding.PKCS7`) },
  { value: 'PKCS5', label: t(`${textKey}.options.padding.PKCS5`) },
  { value: 'ZeroPadding', label: t(`${textKey}.options.padding.ZeroPadding`) },
  { value: 'AnsiX923', label: t(`${textKey}.options.padding.AnsiX923`) },
  { value: 'Iso10126', label: t(`${textKey}.options.padding.Iso10126`) },
  { value: 'NoPadding', label: t(`${textKey}.options.padding.NoPadding`) },
]);

const charsetOptions = computed(() => [
  { value: 'UTF-8', label: t(`${textKey}.options.charset.utf8`) },
  { value: 'ISO-8859-1', label: t(`${textKey}.options.charset.latin1`) },
]);

const outputFormatOptions = computed(() => [
  { value: 'Hex', label: t(`${textKey}.options.outputFormat.hex`) },
  { value: 'Base64', label: t(`${textKey}.options.outputFormat.base64`) },
]);

const cipherOptions = computed<DesCipherOptions>(() => ({
  algorithm: algorithm.value,
  mode: mode.value,
  padding: padding.value,
  charset: charset.value,
  outputFormat: outputFormat.value,
  key: key.value,
  iv: iv.value,
}));

// 加密与解密都作用于左栏输入，结果写入右栏
const output = computed<string>(() => {
  if (!input.value) {
    return '';
  }

  try {
    return action.value === 'encrypt'
      ? desEncrypt(input.value, cipherOptions.value)
      : desDecrypt(input.value, cipherOptions.value);
  }
  catch {
    return t(action.value === 'encrypt' ? `${textKey}.encryptError` : `${textKey}.decryptError`);
  }
});

const inputLabel = computed<string>(() =>
  t(action.value === 'encrypt' ? `${textKey}.encryptInputLabel` : `${textKey}.decryptInputLabel`),
);

const inputPlaceholder = computed<string>(() =>
  t(action.value === 'encrypt' ? `${textKey}.encryptInputPlaceholder` : `${textKey}.decryptInputPlaceholder`),
);

const outputLabel = computed<string>(() =>
  t(action.value === 'encrypt' ? `${textKey}.encryptOutputLabel` : `${textKey}.decryptOutputLabel`),
);

const ivPlaceholder = computed<string>(() =>
  t(isEcb.value ? `${textKey}.ivDisabledHint` : `${textKey}.ivPlaceholder`),
);
</script>

<template>
  <div w-full>
    <div class="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_230px_minmax(0,1fr)]">
      <c-input-text
        v-model:value="input"
        :label="inputLabel"
        :placeholder="inputPlaceholder"
        multiline
        raw-text
        monospace
        rows="18"
        autofocus
      />

      <div flex flex-col items-stretch gap-3>
        <c-select v-model:value="charset" :label="$t('tools.des-cipher.charsetLabel')" :options="charsetOptions" :clearable="false" />

        <c-select v-model:value="algorithm" :label="$t('tools.des-cipher.algorithmLabel')" :options="algorithmOptions" :clearable="false" />

        <c-select v-model:value="mode" :label="$t('tools.des-cipher.modeLabel')" :options="modeOptions" :clearable="false" />

        <c-select v-model:value="padding" :label="$t('tools.des-cipher.paddingLabel')" :options="paddingOptions" :clearable="false" />

        <c-input-text v-model:value="key" :label="$t('tools.des-cipher.keyLabel')" :placeholder="$t('tools.des-cipher.keyPlaceholder')" raw-text monospace />

        <c-input-text
          v-model:value="iv"
          :label="$t('tools.des-cipher.ivLabel')"
          :placeholder="ivPlaceholder"
          raw-text
          monospace
          :disabled="isEcb"
        />

        <c-select v-model:value="outputFormat" :label="$t('tools.des-cipher.outputFormatLabel')" :options="outputFormatOptions" :clearable="false" />

        <c-button type="primary" @click="action = 'encrypt'">
          {{ $t('tools.des-cipher.encrypt') }}
        </c-button>

        <c-button type="warning" @click="action = 'decrypt'">
          {{ $t('tools.des-cipher.decrypt') }}
        </c-button>
      </div>

      <div w-full>
        <div mb-5px>
          {{ outputLabel }}
        </div>

        <TextareaCopyable :value="output" language="txt" />
      </div>
    </div>

    <div mt-4 text-sm op-70>
      {{ $t('tools.des-cipher.notes') }}
    </div>
  </div>
</template>
