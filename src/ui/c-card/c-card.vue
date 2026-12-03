<script lang="ts" setup>
import { useThemeVars } from 'naive-ui';

const props = defineProps<{
  title?: string
}>();

const { title } = toRefs(props);

const themeVars = useThemeVars();
const backgroundColor = computed(() => themeVars.value.cardColor);
const borderColor = computed(() => themeVars.value.borderColor);
</script>

<template>
  <div class="c-card" :style="{ backgroundColor, borderColor }">
    <div v-if="title" class="c-card-title">
      {{ title }}
    </div>
    <slot />
  </div>
</template>

<style scoped>
.c-card {
  border: 1px solid transparent;
  border-radius: 4px;
  padding: 20px 24px;
}

.c-card-title {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 20px;
}
</style>
