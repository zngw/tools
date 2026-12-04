<script setup lang="ts">
import { IconCircleCheck, IconMinimize } from '@tabler/icons-vue';
import TextareaCopyable from '@/components/TextareaCopyable.vue';
import { byteLength, minifyJson, validateJson } from './json-minifier.service';

const { t } = useI18n();

const input = ref('');
const output = ref('');
const actionError = ref('');

const validationError = computed(() => (input.value.trim() ? validateJson(input.value) : null));

const isValid = computed(() => input.value.trim() !== '' && validationError.value === null);

const errorText = computed(() => actionError.value || validationError.value || '');

const stats = computed(() => {
  if (!output.value) {
    return null;
  }

  const before = byteLength(input.value);
  const after = byteLength(output.value);
  return {
    before: before.toLocaleString(),
    after: after.toLocaleString(),
    percent: before > 0 ? Math.round((1 - after / before) * 100) : 0,
  };
});

// 输入变化后，上一次的压缩结果已经过期
watch(input, () => {
  output.value = '';
  actionError.value = '';
});

function compress() {
  if (!isValid.value) {
    return;
  }

  try {
    output.value = minifyJson(input.value);
    actionError.value = '';
  }
  catch (error) {
    output.value = '';
    actionError.value = error instanceof Error ? error.message : String(error);
  }
}

function clearAll() {
  input.value = '';
  output.value = '';
  actionError.value = '';
}
</script>

<template>
  <div w-full flex flex-col gap-4>
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <c-card :title="$t('tools.json-minifier.inputCardTitle')">
        <c-input-text
          v-model:value="input"
          multiline
          raw-text
          monospace
          :rows="16"
          :label="$t('tools.json-minifier.inputLabel')"
          :placeholder="$t('tools.json-minifier.inputPlaceholder')"
        />

        <div mt-3 flex flex-wrap gap-2>
          <c-button type="primary" :disabled="!isValid" @click="compress">
            <IconMinimize size="18" />
            {{ $t('tools.json-minifier.compressButton') }}
          </c-button>
          <c-button @click="clearAll">
            {{ $t('tools.json-minifier.clearButton') }}
          </c-button>
        </div>

        <div v-if="stats" mt-3 text-13px op-70>
          {{ $t('tools.json-minifier.stats', stats) }}
        </div>

        <n-alert
          v-if="errorText"
          mt-3
          type="error"
          :title="$t('tools.json-minifier.invalid')"
        >
          <pre class="m-0 whitespace-pre-wrap break-words font-mono text-12px leading-relaxed">{{ errorText }}</pre>
        </n-alert>

        <div v-else-if="isValid" mt-3 flex items-center gap-1 text-13px text-green-600 dark:text-green-400>
          <IconCircleCheck size="16" />
          {{ $t('tools.json-minifier.valid') }}
        </div>
      </c-card>

      <c-card :title="$t('tools.json-minifier.outputCardTitle')" flex flex-col>
        <TextareaCopyable v-if="output" :value="output" language="txt" wrap fill class="min-h-0 flex-1" />
        <div v-else flex min-h-200px flex-1 items-center justify-center text-center text-13px op-60>
          {{ $t('tools.json-minifier.outputEmpty') }}
        </div>
      </c-card>
    </div>

    <div text-13px op-70>
      {{ $t('tools.json-minifier.hint') }}
    </div>
  </div>
</template>