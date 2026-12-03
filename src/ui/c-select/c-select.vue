<script lang="ts" setup>
import type { SelectOption } from 'naive-ui';
import { translate } from '@/plugins/i18n.plugin';

const props = withDefaults(
  defineProps<{
    value?: string | number | null
    options?: SelectOption[]
    label?: string
    placeholder?: string
    disabled?: boolean
    clearable?: boolean
    searchable?: boolean
  }>(),
  {
    value: null,
    options: () => [],
    label: undefined,
    placeholder: translate('common.selectPlaceholder'),
    disabled: false,
    clearable: true,
    searchable: false,
  },
);
const emit = defineEmits(['update:value']);

const value = useVModel(props, 'value', emit);

const { label, placeholder, options, disabled, clearable, searchable } = toRefs(props);
</script>

<template>
  <div class="c-select">
    <div v-if="label" class="label">
      {{ label }}
    </div>
    <n-select
      v-model:value="value"
      :options="options"
      :placeholder="placeholder"
      :disabled="disabled"
      :clearable="clearable"
      :filterable="searchable"
    />
  </div>
</template>

<style lang="less" scoped>
// 这里不写死 width: 100%:组件样式在 UnoCSS 之后注入,同优先级下会覆盖调用方的 w-xxx 工具类。
// 块级容器里 div 天然满宽,flex 容器里收缩为内容宽度,调用方可用 w-100px 等自由覆盖。
.c-select {
  .label {
    margin-bottom: 5px;
  }

  :deep(.n-select) {
    width: 100%;
  }
}
</style>
