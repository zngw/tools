<script lang="ts" setup>
import type { RouteLocationRaw } from 'vue-router';

const props = withDefaults(
  defineProps<{
    type?: 'default' | 'primary' | 'warning' | 'error' | 'info' | 'success'
    variant?: 'basic' | 'text'
    disabled?: boolean
    round?: boolean
    circle?: boolean
    href?: string
    to?: RouteLocationRaw
    size?: 'small' | 'medium' | 'large'
    bordered?: boolean
  }>(),
  {
    type: 'default',
    variant: 'basic',
    disabled: false,
    round: false,
    circle: false,
    href: undefined,
    to: undefined,
    size: 'medium',
    bordered: undefined,
  },
);

const emit = defineEmits(['click']);

const { variant, disabled, href, type, to, round, circle, size, bordered } = toRefs(props);

function handleClick(event: MouseEvent) {
  if (!disabled.value) {
    emit('click', event);
  }
}

// n-button 没有 to / href 这两个 prop,直接把 tag 设成 router-link 会渲染成未知元素导致点击无效。
// 这里用 router-link 的 custom 模式拿到真实 href 与 navigate,再让 n-button 渲染成 <a>:
// href 保证鼠标悬停可见地址、Ctrl/中键在新标签页打开,navigate 负责站内跳转(内部已 preventDefault)。
function handleRouteClick(navigate: (event?: MouseEvent) => void, event: MouseEvent) {
  handleClick(event);
  navigate(event);
}
</script>

<template>
  <router-link v-if="to" v-slot="{ href: linkHref, navigate }" :to="to" custom>
    <n-button
      class="c-button"
      :type="type"
      :text="variant === 'text'"
      :round="round"
      :circle="circle"
      :disabled="disabled"
      :size="size"
      :bordered="bordered"
      tag="a"
      :href="linkHref"
      @click="(event: MouseEvent) => handleRouteClick(navigate, event)"
    >
      <slot />
    </n-button>
  </router-link>

  <n-button
    v-else
    class="c-button"
    :type="type"
    :text="variant === 'text'"
    :round="round"
    :circle="circle"
    :disabled="disabled"
    :size="size"
    :bordered="bordered"
    :tag="href ? 'a' : 'button'"
    :href="href"
    @click="handleClick"
  >
    <slot />
  </n-button>
</template>

<style scoped>
.c-button {
  text-decoration: none;
}
</style>
