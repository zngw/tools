<script lang="ts" setup>
import { NIcon, useThemeVars } from 'naive-ui';

import { RouterLink } from 'vue-router';
import { IconHome2, IconMenu2 } from '@tabler/icons-vue';

import { storeToRefs } from 'pinia';
import HeroGradient from '../assets/HeroGradient.vue';
import MenuLayout from '../components/MenuLayout.vue';
import NavbarButtons from '../components/NavbarButtons.vue';
import LocaleSelector from '../components/LocaleSelector.vue';
import RewardButton from '../components/RewardButton.vue';
import CommandPalette from '@/modules/command-palette/command-palette.vue';
import { useStyleStore } from '@/stores/style.store';
import { config, withBase } from '@/config';
import type { ToolCategory } from '@/tools/tools.types';
import { useToolStore } from '@/tools/tools.store';
import CollapsibleToolMenu from '@/components/CollapsibleToolMenu.vue';

const themeVars = useThemeVars();
const styleStore = useStyleStore();
const version = config.app.version;

const { t } = useI18n();

const toolStore = useToolStore();
const { favoriteTools, toolsByCategory } = storeToRefs(toolStore);

const tools = computed<ToolCategory[]>(() => [
  ...(favoriteTools.value.length > 0 ? [{ name: t('home.categories.favoriteTools'), components: favoriteTools.value }] : []),
  ...toolsByCategory.value,
]);
</script>

<template>
  <MenuLayout class="menu-layout" :class="{ isSmallScreen: styleStore.isSmallScreen }">
    <template #sider>
      <RouterLink to="/" class="hero-wrapper">
        <HeroGradient class="gradient" />
        <div class="text-wrapper">
          <div class="title">
            {{ $t('home.title') }}
          </div>
          <div class="divider" />
          <div class="subtitle">
            {{ $t('home.subtitle') }}
          </div>
        </div>
      </RouterLink>

      <div class="sider-content">
        <div v-if="styleStore.isSmallScreen" flex flex-col items-center>
          <LocaleSelector w="90%" />

          <div mt-2 flex justify-center>
            <NavbarButtons />
          </div>
        </div>

        <CollapsibleToolMenu :tools-by-category="tools" />

        <div class="footer">
          <div>
            Z-TOOLS {{ version }}
          </div>
          <div>
            {{ $t('footer.copyright', { year: new Date().getFullYear() }) }}
          </div>
          <div class="footer-links">
            <a :href="withBase('rss.xml')" target="_blank" rel="noopener noreferrer">
              {{ $t('footer.rss') }}
            </a>
            <span class="footer-divider" aria-hidden="true">·</span>
            <a :href="withBase('sitemap.xml')" target="_blank" rel="noopener noreferrer">
              {{ $t('footer.sitemap') }}
            </a>
          </div>
          <div v-if="config.app.icpNumber" class="icp">
            <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">
              {{ $t('footer.icpNumber', { number: config.app.icpNumber }) }}
            </a>
          </div>
        </div>
      </div>
    </template>

    <template #content>
      <div flex items-center justify-center gap-2>
        <c-button
          circle
          variant="text"
          :aria-label="$t('home.toggleMenu')"
          @click="styleStore.isMenuCollapsed = !styleStore.isMenuCollapsed"
        >
          <NIcon size="25" :component="IconMenu2" />
        </c-button>

        <c-tooltip :tooltip="$t('home.home')" position="bottom">
          <c-button to="/" circle variant="text" :aria-label="$t('home.home')">
            <NIcon size="25" :component="IconHome2" />
          </c-button>
        </c-tooltip>

        <CommandPalette />

        <LocaleSelector v-if="!styleStore.isSmallScreen" />

        <NavbarButtons v-if="!styleStore.isSmallScreen" />

        <RewardButton v-if="config.app.showRewardButton" />
      </div>
      <slot />
    </template>
  </MenuLayout>
</template>

<style lang="less" scoped>
// 版本号、版权、RSS、站点地图、备案信息固定在侧边栏底部，
// 与顶部 Z-TOOLS 标题一样不随工具菜单滚动。
.footer {
  position: absolute;
  left: 0;
  bottom: 0;
  z-index: 10;
  width: 100%;
  box-sizing: border-box;
  text-align: center;
  color: #838587;
  padding: 12px 8px;
  background-color: var(--n-color);
  border-top: 1px solid v-bind('themeVars.dividerColor');
}

.footer-links {
  margin-top: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;

  a {
    color: inherit;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
}

.footer-divider {
  opacity: 0.5;
}

.icp {
  margin-top: 4px;

  a {
    color: inherit;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
}

.sider-content {
  padding-top: 160px;
  // 底部固定信息栏的高度，保证菜单最后一项可以滚动到其上方
  padding-bottom: 140px;
}

.hero-wrapper {
  position: absolute;
  display: block;
  left: 0;
  width: 100%;
  z-index: 10;
  overflow: hidden;

  .gradient {
    margin-top: -65px;
  }

  .text-wrapper {
    position: absolute;
    left: 0;
    width: 100%;
    text-align: center;
    top: 16px;
    color: #fff;

    .title {
      font-size: 25px;
      font-weight: 600;
    }

    .divider {
      width: 50px;
      height: 2px;
      border-radius: 4px;
      background-color: v-bind('themeVars.primaryColor');
      margin: 0 auto 5px;
    }

    .subtitle {
      font-size: 16px;
    }
  }
}
</style>
