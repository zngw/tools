<script lang="ts" setup>
import type { RouteLocationRaw } from 'vue-router';
import { RouterLink } from 'vue-router';
import { useThemeVars } from 'naive-ui';

const props = withDefaults(
  defineProps<{
    href?: string
    to?: RouteLocationRaw
    type?: 'default' | 'primary'
    target?: string
    rel?: string
  }>(),
  {
    href: undefined,
    to: undefined,
    type: 'default',
    target: undefined,
    rel: undefined,
  },
);

const { href, to, target, rel } = toRefs(props);

const themeVars = useThemeVars();

const tag = computed(() => {
  if (href?.value) {
    return 'a';
  }
  if (to?.value) {
    return RouterLink;
  }
  return 'span';
});

const textColor = computed(() => (props.type === 'primary' ? themeVars.value.primaryColor : 'inherit'));
</script>

<template>
  <component
    :is="tag"
    :href="href ?? (typeof to === 'string' ? to : undefined)"
    class="c-link"
    :to="to"
    :target="target"
    :rel="rel"
    :style="{ color: textColor }"
  >
    <slot />
  </component>
</template>

<style scoped>
.c-link {
  line-height: inherit;
  font-family: inherit;
  font-size: inherit;
  border: none;
  cursor: pointer;
  text-decoration: none;
  font-weight: 400;
  border-radius: 4px;
  transition: opacity cubic-bezier(0.4, 0, 0.2, 1) 0.3s;
}

.c-link:hover {
  opacity: 0.75;
}
</style>
