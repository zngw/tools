<script lang="ts" setup>
import { useThemeVars } from 'naive-ui';

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(defineProps<{ open?: boolean; centered?: boolean }>(), {
  open: false,
  centered: true,
});

const emit = defineEmits(['update:open']);

const isOpen = useVModel(props, 'open', emit, { passive: true });
const themeVars = useThemeVars();
const modal = ref<HTMLDivElement>();

function close() {
  isOpen.value = false;
}

function open() {
  isOpen.value = true;
}

defineExpose({
  close,
  open,
  isOpen,
});

// 点击容器外部（遮罩层）或按 Esc 时关闭
onClickOutside(modal, () => {
  if (isOpen.value) {
    close();
  }
});

useEventListener(window, 'keydown', (event: KeyboardEvent) => {
  if (event.key === 'Escape' && isOpen.value) {
    close();
  }
});
</script>

<template>
  <transition>
    <div
      v-if="isOpen"
      class="c-modal--overlay"
      fixed
      left-0
      top-0
      z-2000
      h-full
      w-full
      flex
      justify-center
      px-2
      :class="{ 'items-center': centered }"
    >
      <div ref="modal" class="c-modal--container" v-bind="$attrs" max-w-xl w-full flex-grow rounded-md pa-24px>
        <slot />
      </div>
    </div>
  </transition>
</template>

<style scoped lang="less">
.c-modal--overlay {
  background-color: rgba(0, 0, 0, 0.5);
  overflow-y: auto;
}

.c-modal--container {
  background-color: v-bind('themeVars.cardColor');
  color: v-bind('themeVars.textColorBase');
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28);
}

.v-enter-active,
.v-leave-active {
  transition: opacity 0.2s ease-in-out;
}

.v-enter-from,
.v-leave-to {
  opacity: 0;
}
</style>
