<script setup lang="ts">
import { NIcon } from 'naive-ui';
import { IconHeart } from '@tabler/icons-vue';
import { useStyleStore } from '@/stores/style.store';
import { config } from '@/config';

const styleStore = useStyleStore();
const { t } = useI18n();

const isOpen = ref(false);

// 二维码放在 public/ 下，引用时需要带上部署的 base 路径（子路径部署也能取到）
const qrcodes = computed(() => [
  { key: 'wechat', src: `${config.app.baseUrl}reward-wepay.png`, label: t('reward.wechat') },
  { key: 'alipay', src: `${config.app.baseUrl}reward-alipay.png`, label: t('reward.alipay') },
]);

function close() {
  isOpen.value = false;
}
</script>

<template>
  <c-tooltip position="bottom" :tooltip="$t('home.support')">
    <c-button
      round
      :bordered="false"
      class="support-button"
      :aria-label="$t('home.buyMeACoffee')"
      @click="isOpen = true"
    >
      {{ $t('home.buyMeACoffee') }}
      <NIcon v-if="!styleStore.isSmallScreen" :component="IconHeart" ml-2 />
    </c-button>
  </c-tooltip>

  <c-modal v-model:open="isOpen" important:max-w-520px>
    <div text-center>
      <n-h3 m-0>
        {{ $t('reward.title') }}
      </n-h3>
      <div mt-2 text-14px op-60>
        {{ $t('reward.description') }}
      </div>
    </div>

    <div mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2>
      <div v-for="qr in qrcodes" :key="qr.key" class="reward-item">
        <!-- 二维码本身是白底，固定用浅色背景，避免深色模式下扫不出来 -->
        <div class="reward-code">
          <img :src="qr.src" :alt="qr.label" loading="lazy" />
        </div>
        <div mt-2 text-14px op-80>
          {{ qr.label }}
        </div>
      </div>
    </div>

    <div mt-4 text-center text-13px op-50>
      {{ $t('reward.hint') }}
    </div>

    <div mt-5 flex justify-center>
      <c-button round @click="close">
        {{ $t('common.close') }}
      </c-button>
    </div>
  </c-modal>
</template>

<style lang="less" scoped>
.support-button {
  background: rgb(27, 76, 134);
  background: linear-gradient(48deg, rgba(27, 76, 134, 1) 0%, rgba(47, 123, 196, 1) 60%, rgba(32, 128, 240, 1) 100%);
  color: #fff !important;
  transition: padding ease 0.2s !important;

  &:hover {
    color: #fff;
    padding-left: 30px;
    padding-right: 30px;
  }
}

.reward-item {
  text-align: center;
}

.reward-code {
  display: inline-block;
  background-color: #fff;
  border-radius: 8px;
  padding: 8px;

  & > img {
    display: block;
    width: 180px;
    max-width: 100%;
    height: auto;
  }
}
</style>
