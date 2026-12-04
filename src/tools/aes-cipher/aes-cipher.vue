<script setup lang="ts">
import type {
  AesCipherFormat,
  AesCipherOptions,
  AesKeySize,
  AesMode,
  AesPadding,
  AesTextCharset,
} from './aes-cipher.service';
import TextareaCopyable from '../../components/TextareaCopyable.vue';
import { aesDecrypt, aesEncrypt } from './aes-cipher.service';

const { t } = useI18n();

type Action = 'encrypt' | 'decrypt';

const textKey = 'tools.aes-cipher';

const input = ref('');
const key = ref('');
const iv = ref('');
const keySize = ref<AesKeySize>(128);
const mode = ref<AesMode>('ECB');
const padding = ref<AesPadding>('PKCS7');
const textCharset = ref<AesTextCharset>('UTF-8');
const cipherFormat = ref<AesCipherFormat>('Base64');
const action = ref<Action>('encrypt');

// ECB 不使用 IV，输入框禁用并置灰
const isEcb = computed<boolean>(() => mode.value === 'ECB');

const keySizeOptions = computed(() => [
  { value: 128, label: t(`${textKey}.options.keySize.bits128`) },
  { value: 192, label: t(`${textKey}.options.keySize.bits192`) },
  { value: 256, label: t(`${textKey}.options.keySize.bits256`) },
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

const textCharsetOptions = computed(() => [
  { value: 'UTF-8', label: t(`${textKey}.options.textCharset.utf8`) },
  { value: 'GBK', label: t(`${textKey}.options.textCharset.gbk`) },
]);

const cipherFormatOptions = computed(() => [
  { value: 'Base64', label: t(`${textKey}.options.cipherFormat.base64`) },
  { value: 'Hex', label: t(`${textKey}.options.cipherFormat.hex`) },
]);

// 「字符集」：加密时选明文编码（UTF-8 / GBK），解密时选密文格式（Base64 / Hex）
const inputFormatOptions = computed(() =>
  action.value === 'encrypt' ? textCharsetOptions.value : cipherFormatOptions.value,
);

const inputFormat = computed<string>({
  get: () => (action.value === 'encrypt' ? textCharset.value : cipherFormat.value),
  set: (value) => {
    if (action.value === 'encrypt') {
      textCharset.value = value as AesTextCharset;
    }
    else {
      cipherFormat.value = value as AesCipherFormat;
    }
  },
});

// 「输出格式」与「字符集」正好相反：加密时是密文格式，解密时是明文编码
const outputFormatOptions = computed(() =>
  action.value === 'encrypt' ? cipherFormatOptions.value : textCharsetOptions.value,
);

const outputFormat = computed<string>({
  get: () => (action.value === 'encrypt' ? cipherFormat.value : textCharset.value),
  set: (value) => {
    if (action.value === 'encrypt') {
      cipherFormat.value = value as AesCipherFormat;
    }
    else {
      textCharset.value = value as AesTextCharset;
    }
  },
});

function setAction(value: string | number) {
  action.value = value === 'decrypt' ? 'decrypt' : 'encrypt';
}

const cipherOptions = computed<AesCipherOptions>(() => ({
  keySize: keySize.value,
  mode: mode.value,
  padding: padding.value,
  textCharset: textCharset.value,
  cipherFormat: cipherFormat.value,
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
      ? aesEncrypt(input.value, cipherOptions.value)
      : aesDecrypt(input.value, cipherOptions.value);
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
    <div class="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_330px_minmax(0,1fr)]">
      <div class="flex min-w-0 flex-col gap-2">
        <div class="flex h-34px items-center gap-3">
          <div class="text-sm op-70">
            {{ inputLabel }}
          </div>

          <n-radio-group :value="action" class="ml-auto" @update:value="setAction">
            <n-radio-button value="encrypt">
              {{ $t('tools.aes-cipher.encrypt') }}
            </n-radio-button>
            <n-radio-button value="decrypt">
              {{ $t('tools.aes-cipher.decrypt') }}
            </n-radio-button>
          </n-radio-group>
        </div>

        <div>
          <c-input-text
            v-model:value="input"
            :placeholder="inputPlaceholder"
            multiline
            raw-text
            monospace
            rows="15"
            autofocus
          />
        </div>
      </div>

      <div class="flex min-w-0 flex-col gap-2">
        <div class="hidden h-34px md:block" />

        <div flex flex-col items-stretch gap-3>
          <c-select
            v-model:value="inputFormat"
            label-position="left"
            label-width="124px"
            :label="$t('tools.aes-cipher.inputFormatLabel')"
            :options="inputFormatOptions"
            :clearable="false"
          />

          <c-select
            v-model:value="keySize"
            label-position="left"
            label-width="124px"
            :label="$t('tools.aes-cipher.keySizeLabel')"
            :options="keySizeOptions"
            :clearable="false"
          />

          <c-select
            v-model:value="mode"
            label-position="left"
            label-width="124px"
            :label="$t('tools.aes-cipher.modeLabel')"
            :options="modeOptions"
            :clearable="false"
          />

          <c-select
            v-model:value="padding"
            label-position="left"
            label-width="124px"
            :label="$t('tools.aes-cipher.paddingLabel')"
            :options="paddingOptions"
            :clearable="false"
          />

          <c-input-text
            v-model:value="iv"
            label-position="left"
            label-width="124px"
            :label="$t('tools.aes-cipher.ivLabel')"
            :placeholder="ivPlaceholder"
            raw-text
            monospace
            :disabled="isEcb"
          />

          <c-input-text
            v-model:value="key"
            label-position="left"
            label-width="124px"
            :label="$t('tools.aes-cipher.keyLabel')"
            :placeholder="$t('tools.aes-cipher.keyPlaceholder')"
            raw-text
            monospace
          />

          <c-select
            v-model:value="outputFormat"
            label-position="left"
            label-width="124px"
            :label="$t('tools.aes-cipher.outputFormatLabel')"
            :options="outputFormatOptions"
            :clearable="false"
          />
        </div>
      </div>

      <div class="flex min-w-0 flex-col gap-2">
        <div class="flex h-34px items-center text-sm op-70">
          {{ outputLabel }}
        </div>

        <div class="min-h-0 flex-1">
          <TextareaCopyable :value="output" wrap fill />
        </div>
      </div>
    </div>

    <div mt-4 text-sm op-70>
      {{ $t('tools.aes-cipher.notes') }}
    </div>
  </div>
</template>