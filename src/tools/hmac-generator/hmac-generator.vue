<script setup lang="ts">
import { IconRefresh } from '@tabler/icons-vue';
import { emptyHmacResult, generateHmac, isBase64, isHex, randomHexKey } from './hmac-generator.service';
import type { HmacAlgorithm, HmacCharset, HmacInputFormat, HmacResult } from './hmac-generator.service';

const { t } = useI18n();

const contentInput = ref('');
const contentFormat = ref<HmacInputFormat>('String');
const charset = ref<HmacCharset>('UTF-8');
const algorithm = ref<HmacAlgorithm>('SHA256');
const keyInput = ref(randomHexKey());
const keyFormat = ref<HmacInputFormat>('String');

const result = ref<HmacResult>({ ...emptyHmacResult });
const errorMessage = ref('');

const formatOptions = computed(() => [
  { label: t('tools.hmac-generator.formatString'), value: 'String' as HmacInputFormat },
  { label: t('tools.hmac-generator.formatHex'), value: 'Hex' as HmacInputFormat },
  { label: t('tools.hmac-generator.formatBase64'), value: 'Base64' as HmacInputFormat },
]);

const charsetOptions = computed(() => [
  { label: t('tools.hmac-generator.charsetUtf8'), value: 'UTF-8' as HmacCharset },
  { label: t('tools.hmac-generator.charsetGbk'), value: 'GBK' as HmacCharset },
  { label: t('tools.hmac-generator.charsetLatin1'), value: 'ISO-8859-1' as HmacCharset },
]);

const algorithmOptions = computed(() => [
  { label: t('tools.hmac-generator.algorithmMd5'), value: 'MD5' as HmacAlgorithm },
  { label: t('tools.hmac-generator.algorithmSha1'), value: 'SHA1' as HmacAlgorithm },
  { label: t('tools.hmac-generator.algorithmSha256'), value: 'SHA256' as HmacAlgorithm },
  { label: t('tools.hmac-generator.algorithmSha384'), value: 'SHA384' as HmacAlgorithm },
  { label: t('tools.hmac-generator.algorithmSha512'), value: 'SHA512' as HmacAlgorithm },
]);

function getValidationError(): string {
  if (contentFormat.value === 'Hex' && !isHex(contentInput.value)) {
    return t('tools.hmac-generator.invalidContentHex');
  }

  if (contentFormat.value === 'Base64' && !isBase64(contentInput.value)) {
    return t('tools.hmac-generator.invalidContentBase64');
  }

  if (keyInput.value.trim() === '') {
    return t('tools.hmac-generator.emptyKey');
  }

  if (keyFormat.value === 'Hex' && !isHex(keyInput.value)) {
    return t('tools.hmac-generator.invalidKeyHex');
  }

  if (keyFormat.value === 'Base64' && !isBase64(keyInput.value)) {
    return t('tools.hmac-generator.invalidKeyBase64');
  }

  return '';
}

function computeHmac() {
  const validationError = getValidationError();
  if (validationError !== '') {
    result.value = { ...emptyHmacResult };
    errorMessage.value = validationError;
    return;
  }

  try {
    result.value = generateHmac({
      content: contentInput.value,
      contentFormat: contentFormat.value,
      charset: charset.value,
      algorithm: algorithm.value,
      key: keyInput.value,
      keyFormat: keyFormat.value,
    });
    errorMessage.value = '';
  }
  catch {
    result.value = { ...emptyHmacResult };
    errorMessage.value = t('tools.hmac-generator.computeError');
  }
}

function regenerateKey() {
  keyInput.value = randomHexKey();
}

function clearAll() {
  contentInput.value = '';
  result.value = { ...emptyHmacResult };
  errorMessage.value = '';
}
</script>

<template>
  <div w-full>
    <div class="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
      <c-card :title="$t('tools.hmac-generator.inputCardTitle')">
        <c-input-text
          v-model:value="contentInput"
          multiline
          raw-text
          rows="6"
          :label="$t('tools.hmac-generator.contentLabel')"
          :placeholder="$t('tools.hmac-generator.contentPlaceholder')"
        />

        <div class="mt-3 grid grid-cols-2 gap-2">
          <c-select
            v-model:value="contentFormat"
            :label="$t('tools.hmac-generator.inputFormatLabel')"
            :options="formatOptions"
          />
          <c-select
            v-model:value="charset"
            :label="$t('tools.hmac-generator.charsetLabel')"
            :options="charsetOptions"
          />
        </div>

        <div mt-3>
          <c-select
            v-model:value="algorithm"
            :label="$t('tools.hmac-generator.algorithmLabel')"
            :options="algorithmOptions"
          />
        </div>

        <div mt-3 flex items-end gap-2>
          <div flex-1 min-w-0>
            <c-input-text
              v-model:value="keyInput"
              raw-text
              monospace
              :label="$t('tools.hmac-generator.keyLabel')"
              :placeholder="$t('tools.hmac-generator.keyPlaceholder')"
            />
          </div>
          <c-select
            v-model:value="keyFormat"
            w-130px flex-shrink-0
            :label="$t('tools.hmac-generator.keyFormatLabel')"
            :options="formatOptions"
          />
        </div>

        <n-divider />

        <div flex flex-wrap gap-2>
          <c-button type="primary" @click="computeHmac">
            {{ $t('tools.hmac-generator.computeButton') }}
          </c-button>
          <c-button @click="clearAll">
            {{ $t('tools.hmac-generator.clearButton') }}
          </c-button>
          <c-button @click="regenerateKey">
            <IconRefresh size="18" />
            {{ $t('tools.hmac-generator.randomKeyButton') }}
          </c-button>
        </div>
      </c-card>

      <c-card :title="$t('tools.hmac-generator.resultCardTitle')">
        <div v-if="errorMessage" mb-3 text-red-500>
          {{ errorMessage }}
        </div>

        <div flex flex-col gap-3>
          <InputCopyable
            :value="result.hex"
            readonly
            monospace
            multiline
            rows="2"
            :label="$t('tools.hmac-generator.outputHexLabel')"
            :placeholder="$t('tools.hmac-generator.outputHexPlaceholder')"
          />
          <InputCopyable
            :value="result.base64"
            readonly
            monospace
            multiline
            rows="2"
            :label="$t('tools.hmac-generator.outputBase64Label')"
            :placeholder="$t('tools.hmac-generator.outputBase64Placeholder')"
          />
        </div>
      </c-card>
    </div>

    <div mt-4 text-sm op-70>
      {{ $t('tools.hmac-generator.notes') }}
    </div>
  </div>
</template>
