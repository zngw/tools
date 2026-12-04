<script setup lang="ts">
import { IconCircleCheck, IconWand } from '@tabler/icons-vue';
import type { DataFormat } from '@/utils/data-format';
import TextareaCopyable from '@/components/TextareaCopyable.vue';
import { beautifyDocument, validateDocument } from './data-format-validator.service';

const { t } = useI18n();

const format = ref<DataFormat>('json');
const input = ref('');
const output = ref('');
const actionError = ref('');

const formatOptions = computed(() => [
  { label: t('tools.data-format-validator.formats.json'), value: 'json' as DataFormat },
  { label: t('tools.data-format-validator.formats.yaml'), value: 'yaml' as DataFormat },
  { label: t('tools.data-format-validator.formats.toml'), value: 'toml' as DataFormat },
]);

const formatLabel = computed(() => t(`tools.data-format-validator.formats.${format.value}`));

const validationError = computed(() => (input.value.trim() ? validateDocument(input.value, format.value) : null));

const isValid = computed(() => input.value.trim() !== '' && validationError.value === null);

const errorText = computed(() => actionError.value || validationError.value || '');

// 输入或格式变化后，之前的美化结果已经过期，直接清空避免误导
watch([input, format], () => {
  output.value = '';
  actionError.value = '';
});

function beautify() {
  if (!isValid.value) {
    return;
  }

  try {
    output.value = beautifyDocument(input.value, format.value);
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
    <div flex flex-wrap items-end gap-3>
      <c-select
        v-model:value="format"
        :clearable="false"
        :label="$t('tools.data-format-validator.formatLabel')"
        :options="formatOptions"
        class="w-160px"
      />
    </div>

    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <c-card :title="$t('tools.data-format-validator.inputCardTitle')">
        <c-input-text
          v-model:value="input"
          multiline
          raw-text
          monospace
          :rows="16"
          :label="$t('tools.data-format-validator.inputLabel')"
          :placeholder="$t('tools.data-format-validator.inputPlaceholder')"
        />

        <div mt-3 flex flex-wrap gap-2>
          <c-button type="primary" :disabled="!isValid" @click="beautify">
            <IconWand size="18" />
            {{ $t('tools.data-format-validator.beautifyButton') }}
          </c-button>
          <c-button @click="clearAll">
            {{ $t('tools.data-format-validator.clearButton') }}
          </c-button>
        </div>

        <n-alert
          v-if="errorText"
          mt-3
          type="error"
          :title="$t('tools.data-format-validator.invalid', { format: formatLabel })"
        >
          <pre class="m-0 whitespace-pre-wrap break-words font-mono text-12px leading-relaxed">{{ errorText }}</pre>
        </n-alert>

        <div v-else-if="isValid" mt-3 flex items-center gap-1 text-13px text-green-600 dark:text-green-400>
          <IconCircleCheck size="16" />
          {{ $t('tools.data-format-validator.valid', { format: formatLabel }) }}
        </div>
      </c-card>

      <c-card :title="$t('tools.data-format-validator.outputCardTitle')" flex flex-col>
        <TextareaCopyable v-if="output" :value="output" language="txt" wrap fill class="min-h-0 flex-1" />
        <div v-else flex min-h-200px flex-1 items-center justify-center text-center text-13px op-60>
          {{ $t('tools.data-format-validator.outputEmpty') }}
        </div>
      </c-card>
    </div>

    <div text-13px op-70>
      {{ $t('tools.data-format-validator.hint') }}
    </div>
  </div>
</template>