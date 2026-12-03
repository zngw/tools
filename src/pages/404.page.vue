<script setup lang="ts">
import { useHead } from '@vueuse/head';
import { IconSearchOff } from '@tabler/icons-vue';

const { t } = useI18n();
useHead({ title: computed(() => `${t('404.notFound')} - Tools`) });
</script>

<template>
  <div mt-20 flex flex-col items-center>
    <span text-90px lh-1 op-50>
      <IconSearchOff />
    </span>

    <h1 m-0 mt-3>
      {{ $t('404.notFound') }}
    </h1>
    <div mt-4 op-60>
      {{ $t('404.sorry') }}
    </div>
    <div mb-8 op-60>
      {{ $t('404.maybe') }}
    </div>

    <c-button to="/">
      {{ $t('404.backHome') }}
    </c-button>
  </div>
</template>
