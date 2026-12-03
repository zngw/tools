<script setup lang="ts">
import { useThemeVars } from 'naive-ui';
import type { PaletteOption } from '../command-palette.types';

const themeVars = useThemeVars();

const props = withDefaults(defineProps<{ option: PaletteOption; selected?: boolean }>(), {
  selected: false,
});

const emit = defineEmits(['activated']);
const { option, selected } = toRefs(props);

const element = ref<HTMLElement>();

// 用方向键选中时,保证选中项在可滚动的结果列表中可见
watch(selected, value => {
  if (value) {
    element.value?.scrollIntoView({ block: 'nearest' });
  }
});
</script>

<template>
  <div
    ref="element"
    role="option"
    :aria-selected="selected"
    :class="{ 'palette-option--selected': selected }"
    class="palette-option"
    w-full
    flex
    cursor-pointer
    items-center
    overflow-hidden
    rounded
    p-3
    transition
    @click="() => emit('activated', option)"
  >
    <component :is="option.icon" v-if="option.icon" mr-3 h-30px w-30px shrink-0 op-50 />

    <div flex-1 overflow-hidden>
      <div truncate font-bold lh-tight op-90>
        {{ option.name }}
      </div>

      <div v-if="option.description" truncate lh-tight op-60>
        {{ option.description }}
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.palette-option {
  &:hover,
  &--selected {
    // 跟随主题主色，避免写死颜色后换色要改多处
    background-color: v-bind('themeVars.primaryColor');
    color: #fff;
  }
}
</style>
