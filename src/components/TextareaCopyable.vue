<script setup lang="ts">
import { IconCopy } from '@tabler/icons-vue';
import { useCopy } from '@/composable/copy';

const props = withDefaults(
  defineProps<{
    value: string
    language?: string
    copyPlacement?: 'top-right' | 'outside' | 'none'
    copyMessage?: string
    /** 长文本是否自动换行（默认按原样横向滚动） */
    wrap?: boolean
    /** 撑满父容器高度：用于与相邻列等高 */
    fill?: boolean
  }>(),
  {
    language: 'txt',
    copyPlacement: 'top-right',
    copyMessage: undefined,
    wrap: false,
    fill: false,
  },
);

const { value, copyPlacement, copyMessage, wrap } = toRefs(props);

const { t } = useI18n();
const { copy, isJustCopied } = useCopy({ source: value, createToast: false });
const tooltipText = computed(() =>
  isJustCopied.value ? t('copy.copied') : (copyMessage.value ?? t('copy.copyToClipboard')),
);
</script>

<template>
  <div :style="{ overflowX: 'hidden', width: '100%', height: fill ? '100%' : undefined }">
    <c-card relative :style="fill ? { height: '100%', display: 'flex', flexDirection: 'column' } : undefined">
      <n-scrollbar x-scrollable trigger="none" :style="fill ? { flex: '1 1 0', minHeight: 0 } : undefined">
        <pre class="code" :class="{ 'code--wrap': wrap }">{{ value }}</pre>
      </n-scrollbar>
      <div absolute right-10px top-10px>
        <c-tooltip v-if="value" :tooltip="tooltipText" position="left">
          <c-button circle important:h-10 important:w-10 @click="copy()">
            <IconCopy size="22" />
          </c-button>
        </c-tooltip>
      </div>
    </c-card>
    <div v-if="copyPlacement === 'outside'" mt-4 flex justify-center>
      <c-button @click="copy()">
        {{ tooltipText }}
      </c-button>
    </div>
  </div>
</template>

<style lang="less" scoped>
::v-deep(.n-scrollbar) {
  padding-bottom: 10px;
  margin-bottom: -10px;
}

.code {
  margin: 0;
  padding: 0;
  font-family: 'Fira Code', 'JetBrains Mono', Consolas, 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.6;
  white-space: pre;
}

.code--wrap {
  padding-right: 44px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  word-break: break-word;
}
</style>
