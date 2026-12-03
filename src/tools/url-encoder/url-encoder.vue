<script setup lang="ts">
import { tryDecodeUrl, tryEncodeUrl, urlEncodingModes } from './url-encoder.service';
import type { UrlEncodingModeKey } from './url-encoder.service';

const { t } = useI18n();

const mode = ref<UrlEncodingModeKey>('component');

const modeOptions = computed(() =>
  urlEncodingModes.map(({ key }) => ({ label: t(`tools.url-encoder.modes.${key}`), value: key })),
);

const encodeInput = ref('Hello world :) 你好，世界');
const decodeInput = ref('Hello%20world%20%3A)%20%E4%BD%A0%E5%A5%BD%EF%BC%8C%E4%B8%96%E7%95%8C');

const encodeOutput = computed(() => {
  if (!encodeInput.value) {
    return '';
  }

  const result = tryEncodeUrl(encodeInput.value, mode.value);
  return result ?? t('tools.url-encoder.encodeError');
});

const decodeOutput = computed(() => {
  if (!decodeInput.value) {
    return '';
  }

  const result = tryDecodeUrl(decodeInput.value, mode.value);
  return result ?? t('tools.url-encoder.decodeError');
});
</script>

<template>
  <div>
    <div flex flex-wrap items-center gap-2>
      <span op-70>{{ $t('tools.url-encoder.modeLabel') }}</span>
      <c-select v-model:value="mode" class="w-260px" :options="modeOptions" :clearable="false" />
    </div>

    <n-divider />

    <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
      <c-card :title="$t('tools.url-encoder.encodeCardTitle')">
        <c-input-text
          v-model:value="encodeInput"
          multiline
          raw-text
          autofocus
          rows="4"
          :label="$t('tools.url-encoder.encodeLabel')"
          :placeholder="$t('tools.url-encoder.encodePlaceholder')"
        />

        <n-divider />

        <TextareaCopyable :value="encodeOutput" language="txt" />
      </c-card>

      <c-card :title="$t('tools.url-encoder.decodeCardTitle')">
        <c-input-text
          v-model:value="decodeInput"
          multiline
          raw-text
          monospace
          rows="4"
          :label="$t('tools.url-encoder.decodeLabel')"
          :placeholder="$t('tools.url-encoder.decodePlaceholder')"
        />

        <n-divider />

        <TextareaCopyable :value="decodeOutput" language="txt" />
      </c-card>
    </div>
  </div>
</template>
