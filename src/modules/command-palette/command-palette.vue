<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { IconSearch } from '@tabler/icons-vue';
import CommandPaletteOption from './components/command-palette-option.vue';
import { useCommandPaletteStore } from './command-palette.store';
import type { PaletteOption } from './command-palette.types';

const isModalOpen = ref(false);
const inputRef = ref();
const router = useRouter();
const isMac = computed(() => window.navigator.userAgent.toLowerCase().includes('mac'));

const commandPaletteStore = useCommandPaletteStore();
const { searchPrompt, filteredSearchResult } = storeToRefs(commandPaletteStore);

// 面板内容是 v-if 渲染的,需要等 DOM 更新后再聚焦输入框
whenever(isModalOpen, () => nextTick(() => inputRef.value?.focus()));

// 快捷键直接用 keydown 的修饰键状态判断,而不是 useMagicKeys 的组合键:
// 组合键依赖「先按下 Control 再按下 K」两次独立事件,这样写只要浏览器带上了 ctrlKey/metaKey 就能生效,更稳。
useEventListener(window, 'keydown', (event: KeyboardEvent) => {
  const isK = event.code === 'KeyK' || event.key?.toLowerCase() === 'k';

  if ((event.ctrlKey || event.metaKey) && isK) {
    event.preventDefault();
    open();
    return;
  }

  if (event.key === 'Escape' && isModalOpen.value) {
    close();
  }
});

function open() {
  isModalOpen.value = true;
}

function close() {
  isModalOpen.value = false;
  searchPrompt.value = '';
}

// 分组结果摊平成一维列表,方便用方向键在全部结果之间移动
const flatOptions = computed(() => Object.values(filteredSearchResult.value).flat());

const selectedOptionIndex = ref(0);

watch([searchPrompt, filteredSearchResult], () => {
  selectedOptionIndex.value = 0;
});

function handleKeydown(event: KeyboardEvent) {
  const { key } = event;
  const isEnterPressed = key === 'Enter';
  const isArrowUpOrDown = ['ArrowUp', 'ArrowDown'].includes(key);
  const isArrowDown = key === 'ArrowDown';

  if (isArrowUpOrDown) {
    const increment = isArrowDown ? 1 : -1;
    const maxIndex = Math.max(flatOptions.value.length - 1, 0);

    selectedOptionIndex.value = Math.min(Math.max(selectedOptionIndex.value + increment, 0), maxIndex);

    return;
  }

  if (isEnterPressed) {
    activateOption(flatOptions.value[selectedOptionIndex.value]);
  }
}

function getOptionIndex(option: PaletteOption) {
  return flatOptions.value.indexOf(option);
}

function activateOption(option?: PaletteOption) {
  if (!option) {
    return;
  }

  const { closeOnSelect } = option;

  if (option.action) {
    option.action();

    // 动作类选项(如切换主题)默认保持面板打开,除非显式声明 closeOnSelect
    if (closeOnSelect) {
      close();
    }

    return;
  }

  const closeAfterNavigation = closeOnSelect ?? true;

  if (option.to) {
    router.push(option.to);

    if (closeAfterNavigation) {
      close();
    }

    return;
  }

  if (option.href) {
    window.open(option.href, '_blank');

    if (closeAfterNavigation) {
      close();
    }
  }
}
</script>

<template>
  <div flex-1 min-w-0 max-w-420px>
    <c-button w-full important:justify-start :aria-label="$t('search.label')" @click="open">
      <span flex items-center gap-3 op-40 w-full>
        <IconSearch size="18" shrink-0 />

        <span truncate>
          {{ $t('search.label') }}
        </span>

        <span hidden flex-1 border border-current border-op-40 rounded border-solid px-5px py-2px text-12px sm:inline>
          {{ isMac ? 'Cmd' : 'Ctrl' }}&nbsp;+&nbsp;K
        </span>
      </span>
    </c-button>

    <c-modal v-model:open="isModalOpen" shadow-xl @keydown="handleKeydown">
      <c-input-text
        ref="inputRef"
        v-model:value="searchPrompt"
        raw-text
        :placeholder="$t('search.placeholder')"
        :aria-label="$t('search.label')"
        clearable
      />

      <div class="palette-results">
        <div v-if="flatOptions.length === 0" mt-4 text-center op-60>
          {{ $t('search.noResults') }}
        </div>

        <div v-for="(options, category) in filteredSearchResult" :key="category">
          <div ml-3 mt-3 text-13px font-bold text-primary op-60>
            {{ category }}
          </div>

          <command-palette-option
            v-for="option in options"
            :key="option.name"
            :option="option"
            :selected="selectedOptionIndex === getOptionIndex(option)"
            @activated="activateOption"
          />
        </div>
      </div>

      <div mt-3 border-t border-solid border-current border-op-10 pt-2 text-12px op-50 text-center>
        {{ $t('search.hints') }}
      </div>
    </c-modal>
  </div>
</template>

<style scoped lang="less">
// 面板靠上显示,并收紧内边距(与 it-tools 的 command palette 一致)
:deep(.c-modal--overlay) {
  align-items: flex-start;
  padding-top: 80px;
}

:deep(.c-modal--container) {
  max-width: 650px;
  padding: 12px;
}

:deep(.c-input-text) {
  font-size: 18px;

  .input-wrapper {
    padding: 4px 4px 4px 18px;
  }
}

.palette-results {
  max-height: 50vh;
  overflow-y: auto;
  padding-bottom: 4px;
}
</style>
