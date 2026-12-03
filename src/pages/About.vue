<script setup lang="ts">
import { useHead } from '@vueuse/head';

const { t } = useI18n();
useHead({ title: computed(() => t('about.title')) });
</script>

<template>
  <div mx-auto mt-50px max-w-600px>
    <n-h2>
      {{ $t('about.title') }}
    </n-h2>
    <n-p>{{ $t('about.p1') }}</n-p>
    <n-p>{{ $t('about.p2') }}</n-p>
    <n-p>{{ $t('about.p3') }}</n-p>
  </div>
</template>
