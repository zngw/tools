<script setup lang="ts">
import { availableLocales } from '@/plugins/i18n.plugin';

const { locale } = useI18n();

const localeOptions = computed(() =>
  Object.entries(availableLocales).map(([value, label]) => ({
    label,
    value,
  })),
);
</script>

<template>
  <c-select
    v-model:value="locale"
    :options="localeOptions"
    :placeholder="$t('localeSelector.placeholder')"
    w-100px
  />
</template>
