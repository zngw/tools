<script setup lang="ts">
import { dateFormats, detectDateTimeFormatKey } from './date-time-converter.service';
import type { DateTimeFormatDefinition } from './date-time-converter.service';

const { t } = useI18n();

const inputDate = ref('');
// 默认按毫秒时间戳解析（与参考实现的默认项一致）
const inputFormatKey = ref('timestamp');

const now = useNow();

// 输入内容变化时自动识别格式，并同步右侧的「输入格式」下拉框
watch(inputDate, (value) => {
  const detected = detectDateTimeFormatKey(value);
  if (detected && detected !== inputFormatKey.value) {
    inputFormatKey.value = detected;
  }
});

const formatOptions = computed(() =>
  dateFormats.map(({ key }) => ({ label: t(`tools.date-time-converter.formats.${key}`), value: key })),
);

const parsedDate = computed(() => {
  if (!inputDate.value) {
    return now.value;
  }

  const format = dateFormats.find(({ key }) => key === inputFormatKey.value);
  if (!format) {
    return null;
  }

  try {
    return format.parse(inputDate.value);
  }
  catch {
    return null;
  }
});

const hasError = computed(() => Boolean(inputDate.value) && !parsedDate.value);

function formatValue(format: DateTimeFormatDefinition): string {
  if (!parsedDate.value) {
    return '';
  }

  try {
    return format.format(parsedDate.value);
  }
  catch {
    return '';
  }
}
</script>

<template>
  <div>
    <div flex items-start gap-2>
      <c-input-text
        v-model:value="inputDate"
        class="flex-1"
        raw-text
        clearable
        autofocus
        :label="$t('tools.date-time-converter.inputLabel')"
        :placeholder="$t('tools.date-time-converter.inputPlaceholder')"
      />

      <c-select
        v-model:value="inputFormatKey"
        class="w-170px flex-shrink-0"
        :label="$t('tools.date-time-converter.inputFormatLabel')"
        :options="formatOptions"
        :clearable="false"
      />
    </div>

    <div v-if="hasError" mt-2 text-red-500>
      {{ $t('tools.date-time-converter.invalidDate') }}
    </div>

    <n-divider />

    <InputCopyable
      v-for="format in dateFormats"
      :key="format.key"
      mt-2
      readonly
      :label="$t(`tools.date-time-converter.formats.${format.key}`)"
      label-width="160px"
      label-position="left"
      label-align="right"
      :value="formatValue(format)"
      :placeholder="$t('tools.date-time-converter.invalidPlaceholder')"
    />
  </div>
</template>
