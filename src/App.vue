<script setup lang="ts">
import { RouterView, useRoute } from 'vue-router';
import { useHead } from '@vueuse/head';
import { NGlobalStyle, NMessageProvider, NNotificationProvider, darkTheme } from 'naive-ui';
import { darkThemeOverrides, lightThemeOverrides } from './themes';
import { layouts } from './layouts';
import { isSupportedLocale } from './plugins/i18n.plugin';
import { useStyleStore } from './stores/style.store';
import { withBase } from './config';

const route = useRoute();

// 让浏览器和阅读器能自动发现 RSS。
useHead({
  link: [
    {
      rel: 'alternate',
      type: 'application/rss+xml',
      title: 'Z-TOOLS RSS',
      href: withBase('rss.xml'),
    },
  ],
});
const layout = computed(() => route?.meta?.layout ?? layouts.base);
const styleStore = useStyleStore();

const theme = computed(() => (styleStore.isDarkTheme ? darkTheme : null));
const themeOverrides = computed(() => (styleStore.isDarkTheme ? darkThemeOverrides : lightThemeOverrides));

const { locale } = useI18n();

// 语言优先级：用户手动选择过（localStorage）> 浏览器/系统语言检测 > 中文兜底。
// 自动检测结果不写入 localStorage，只有用户手动切换时才记住。
const storedLocale = useStorage<string | null>('locale', null);

if (isSupportedLocale(storedLocale.value) && storedLocale.value !== locale.value) {
  locale.value = storedLocale.value;
}

watch(locale, value => {
  storedLocale.value = value;
});
</script>

<template>
  <n-config-provider :theme="theme" :theme-overrides="themeOverrides">
    <NGlobalStyle />
    <NMessageProvider placement="bottom">
      <NNotificationProvider placement="bottom-right">
        <component :is="layout">
          <RouterView />
        </component>
      </NNotificationProvider>
    </NMessageProvider>
  </n-config-provider>
</template>

<style>
body {
  min-height: 100%;
  margin: 0;
  padding: 0;
}

html {
  height: 100%;
  margin: 0;
  padding: 0;
}

* {
  box-sizing: border-box;
}
</style>
