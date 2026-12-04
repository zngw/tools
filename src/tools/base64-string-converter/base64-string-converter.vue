<script setup lang="ts">
import TextareaCopyable from '../../components/TextareaCopyable.vue';
import { base64ToUtf8, utf8ToBase64 } from './base64-string-converter.service';
import { translate } from '@/plugins/i18n.plugin';

const { t } = useI18n();

const textInput = ref('');
const base64Input = ref('');

const textToBase64 = computed(() => {
  try {
    return textInput.value ? utf8ToBase64(textInput.value) : '';
  }
  catch {
    return translate('tools.base64-string-converter.encodeError');
  }
});

const base64ToText = computed(() => {
  try {
    return base64Input.value ? base64ToUtf8(base64Input.value) : '';
  }
  catch {
    return translate('tools.base64-string-converter.decodeError');
  }
});
</script>

<template>
  <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
    <c-card :title="$t('tools.base64-string-converter.encodeCardTitle')">
      <c-input-text
        v-model:value="textInput"
        multiline
        raw-text
        :placeholder="$t('tools.base64-string-converter.encodePlaceholder')"
        rows="4"
        autofocus
        :label="$t('tools.base64-string-converter.encodeLabel')"
      />

      <n-divider />

      <TextareaCopyable :value="textToBase64" language="txt" wrap />
    </c-card>

    <c-card :title="$t('tools.base64-string-converter.decodeCardTitle')">
      <c-input-text
        v-model:value="base64Input"
        multiline
        raw-text
        monospace
        :placeholder="$t('tools.base64-string-converter.decodePlaceholder')"
        rows="4"
        :label="$t('tools.base64-string-converter.decodeLabel')"
      />

      <n-divider />

      <TextareaCopyable :value="base64ToText" language="txt" wrap />
    </c-card>
  </div>
</template>
