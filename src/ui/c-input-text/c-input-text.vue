<script lang="ts" setup>
import { IconEye, IconEyeOff, IconX } from '@tabler/icons-vue';
import { useThemeVars } from 'naive-ui';
import { generateRandomId } from '@/utils/random';
import { translate } from '@/plugins/i18n.plugin';

const props = withDefaults(
  defineProps<{
    value?: string
    id?: string
    placeholder?: string
    label?: string
    readonly?: boolean
    disabled?: boolean
    labelPosition?: 'top' | 'left'
    labelWidth?: string
    labelAlign?: 'left' | 'right'
    clearable?: boolean
    autocapitalize?: 'none' | 'sentences' | 'words' | 'characters' | 'on' | 'off' | string
    autocomplete?: 'on' | 'off' | string
    autocorrect?: 'on' | 'off' | string
    spellcheck?: 'true' | 'false' | boolean
    rawText?: boolean
    type?: 'text' | 'password'
    multiline?: boolean
    rows?: number | string
    autofocus?: boolean
    monospace?: boolean
  }>(),
  {
    value: '',
    id: generateRandomId,
    placeholder: translate('common.inputPlaceholder'),
    label: undefined,
    readonly: false,
    disabled: false,
    labelPosition: 'top',
    labelWidth: 'auto',
    labelAlign: 'left',
    clearable: false,
    autocapitalize: undefined,
    autocomplete: undefined,
    autocorrect: undefined,
    spellcheck: undefined,
    rawText: false,
    type: 'text',
    multiline: false,
    rows: 3,
    autofocus: false,
    monospace: false,
  },
);
const emit = defineEmits(['update:value']);
const value = useVModel(props, 'value', emit);
const showPassword = ref(false);

const {
  id,
  placeholder,
  label,
  labelPosition,
  labelWidth,
  labelAlign,
  readonly,
  disabled,
  clearable,
  type,
  multiline,
  rows,
  rawText,
  autofocus,
  monospace,
} = toRefs(props);

const themeVars = useThemeVars();

const textareaRef = ref<HTMLTextAreaElement>();
const inputRef = ref<HTMLInputElement>();

const htmlInputType = computed(() => {
  if (type.value === 'password' && !showPassword.value) {
    return 'password';
  }

  return 'text';
});

function focus() {
  if (multiline.value) {
    textareaRef.value?.focus();
    return;
  }
  inputRef.value?.focus();
}

defineExpose({
  focus,
});

onMounted(() => {
  if (autofocus.value) {
    focus();
  }
});
</script>

<template>
  <div class="c-input-text" :class="{ disabled, 'label-left': labelPosition === 'left', multiline }">
    <label v-if="label" :for="id" class="label"> {{ label }} </label>

    <div class="feedback-wrapper">
      <div class="input-wrapper">
        <slot name="prefix" />

        <textarea
          v-if="multiline"
          :id="id"
          ref="textareaRef"
          v-model="value"
          class="input"
          :class="{
            'leading-5 !font-mono': monospace,
          }"
          :placeholder="placeholder"
          :readonly="readonly"
          :disabled="disabled"
          :autocapitalize="autocapitalize ?? (rawText ? 'off' : undefined)"
          :autocomplete="autocomplete ?? (rawText ? 'off' : undefined)"
          :autocorrect="autocorrect ?? (rawText ? 'off' : undefined)"
          :spellcheck="spellcheck ?? (rawText ? false : undefined)"
          :rows="rows"
        />

        <input
          v-else
          :id="id"
          ref="inputRef"
          v-model="value"
          :type="htmlInputType"
          class="input"
          :class="{
            'leading-5 !font-mono': monospace,
          }"
          size="1"
          :placeholder="placeholder"
          :readonly="readonly"
          :disabled="disabled"
          :autocapitalize="autocapitalize ?? (rawText ? 'off' : undefined)"
          :autocomplete="autocomplete ?? (rawText ? 'off' : undefined)"
          :autocorrect="autocorrect ?? (rawText ? 'off' : undefined)"
          :spellcheck="spellcheck ?? (rawText ? false : undefined)"
        >

        <c-button v-if="clearable && value" variant="text" circle size="small" @click="value = ''">
          <IconX size="18" />
        </c-button>

        <c-button v-if="type === 'password'" variant="text" circle size="small" @click="showPassword = !showPassword">
          <IconEyeOff v-if="!showPassword" size="18" />
          <IconEye v-if="showPassword" size="18" />
        </c-button>
        <slot name="suffix" />
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
.c-input-text {
  display: inline-flex;
  flex-direction: column;
  width: 100%;

  &.label-left {
    flex-direction: row;
    align-items: baseline;
  }

  & > .label {
    margin-bottom: 5px;
    flex: 0 0 v-bind('labelWidth');
    text-align: v-bind('labelAlign');
    padding-right: 12px;
  }

  .feedback-wrapper {
    flex: 1 1 0;
    min-width: 0;
  }

  .input-wrapper {
    display: flex;
    flex-direction: row;
    align-items: center;
    background-color: v-bind('themeVars.inputColor');
    border: 1px solid v-bind('themeVars.borderColor');
    border-radius: 4px;
    padding: 0 4px 0 12px;
    transition: border-color 0.2s ease-in-out;

    & > .input {
      flex: 1 1 0;
      min-width: 0;

      padding: 8px 0;
      outline: none;
      background-color: transparent;
      background-image: none;
      box-shadow: none;
      border: none;
      color: v-bind('themeVars.textColorBase');
      font-family: inherit;
      font-size: inherit;

      &::placeholder {
        color: v-bind('themeVars.textColor3');
      }
    }

    &.multiline {
      resize: vertical;
      overflow: hidden;

      & > textarea {
        height: 100%;
        resize: none;
        word-break: break-word;
        white-space: pre-wrap;
        overflow-wrap: break-word;
      }
    }

    &:hover {
      border-color: v-bind('themeVars.primaryColor');
    }

    &:focus-within {
      border-color: v-bind('themeVars.primaryColor');
    }
  }

  &.disabled .input-wrapper {
    opacity: 0.5;

    &:hover,
    &:focus-within {
      border-color: v-bind('themeVars.borderColor');
    }

    & > .input {
      cursor: not-allowed;
    }
  }
}
</style>
