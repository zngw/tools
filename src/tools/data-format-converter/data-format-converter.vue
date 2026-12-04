<script setup lang="ts">
import { IconArrowsExchange } from '@tabler/icons-vue';
import type { DataFormat } from '../../utils/data-format';
import TextareaCopyable from '../../components/TextareaCopyable.vue';
import { DataFormatError, parseDocument, stringifyDocument } from '../../utils/data-format';

const { t } = useI18n();

const sourceFormat = ref<DataFormat>('json');
const targetFormat = ref<DataFormat>('yaml');
const input = ref('');

const formatOptions = computed(() => [
  { label: t('tools.data-format-converter.formats.json'), value: 'json' as DataFormat },
  { label: t('tools.data-format-converter.formats.yaml'), value: 'yaml' as DataFormat },
  { label: t('tools.data-format-converter.formats.toml'), value: 'toml' as DataFormat },
]);

interface ConversionResult {
  output: string
  error: unknown
}

const conversion = computed<ConversionResult>(() => {
  if (!input.value.trim()) {
    return { output: '', error: null };
  }

  try {
    const data = parseDocument(input.value, sourceFormat.value);
    return { output: stringifyDocument(data, targetFormat.value), error: null };
  }
  catch (error) {
    return { output: '', error };
  }
});

const hasResult = computed(() => input.value.trim() !== '' && conversion.value.error === null);

const errorText = computed(() => describeError(conversion.value.error));

function firstLine(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return message.split('\n')[0] ?? '';
}

function describeError(error: unknown): string {
  if (error instanceof DataFormatError) {
    if (error.code === 'tomlRootNotObject') {
      return t('tools.data-format-converter.errors.tomlRootNotObject');
    }

    if (error.code === 'tomlNullUnsupported') {
      return t('tools.data-format-converter.errors.tomlNullUnsupported');
    }

    const format = t(`tools.data-format-converter.formats.${error.format}`);
    const message = firstLine(error);
    return error.code === 'parseFailed'
      ? t('tools.data-format-converter.errors.parseFailed', { format, message })
      : t('tools.data-format-converter.errors.serializeFailed', { format, message });
  }

  return t('tools.data-format-converter.errors.unknown');
}

/** 交换时把当前结果移回输入框，并同时调换源/目标格式，避免内容被按错误格式解析 */
function swapFormats() {
  if (!hasResult.value) {
    return;
  }

  const previousOutput = conversion.value.output;
  const previousSource = sourceFormat.value;
  input.value = previousOutput;
  sourceFormat.value = targetFormat.value;
  targetFormat.value = previousSource;
}
</script>

<template>
  <div w-full flex flex-col gap-4>
    <div flex flex-wrap items-end gap-3>
      <c-select
        v-model:value="sourceFormat"
        :clearable="false"
        :label="$t('tools.data-format-converter.sourceFormatLabel')"
        :options="formatOptions"
        class="w-160px"
      />

      <c-button :disabled="!hasResult" @click="swapFormats">
        <IconArrowsExchange size="18" />
        {{ $t('tools.data-format-converter.swapButton') }}
      </c-button>

      <c-select
        v-model:value="targetFormat"
        :clearable="false"
        :label="$t('tools.data-format-converter.targetFormatLabel')"
        :options="formatOptions"
        class="w-160px"
      />
    </div>

    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <c-card :title="$t('tools.data-format-converter.inputCardTitle')">
        <c-input-text
          v-model:value="input"
          multiline
          raw-text
          monospace
          :rows="18"
          :label="$t('tools.data-format-converter.inputLabel')"
          :placeholder="$t('tools.data-format-converter.inputPlaceholder')"
        />

        <n-alert v-if="conversion.error" mt-3 type="error">
          {{ errorText }}
        </n-alert>
      </c-card>

      <c-card :title="$t('tools.data-format-converter.outputCardTitle')" flex flex-col>
        <TextareaCopyable v-if="hasResult" :value="conversion.output" language="txt" wrap fill class="min-h-0 flex-1" />
        <div v-else flex min-h-200px flex-1 items-center justify-center text-center text-13px op-60>
          {{ $t('tools.data-format-converter.outputEmpty') }}
        </div>
      </c-card>
    </div>

    <div text-13px op-70>
      {{ $t('tools.data-format-converter.hint') }}
    </div>
  </div>
</template>
