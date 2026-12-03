<script setup lang="ts">
import type { RsaKeyPairPem } from './rsa-key-pair-generator.service';
import TextareaCopyable from '../../components/TextareaCopyable.vue';
import { generateKeyPair } from './rsa-key-pair-generator.service';

const { t } = useI18n();

const MIN_BITS = 256;
const MAX_BITS = 16384;
const DEFAULT_BITS = 2048;

const bits = ref<number | null>(DEFAULT_BITS);
const isGenerating = ref(false);
const keyPair = ref<RsaKeyPairPem | null>(null);
const failed = ref(false);

// 与 it-tools 一致：位数需在 256-16384 之间且为 8 的倍数
const isValidBits = computed<boolean>(() => {
  const value = bits.value;
  return typeof value === 'number' && Number.isInteger(value) && value % 8 === 0 && value >= MIN_BITS && value <= MAX_BITS;
});

async function handleGenerate() {
  if (isGenerating.value || !isValidBits.value) {
    return;
  }

  isGenerating.value = true;
  failed.value = false;
  try {
    keyPair.value = await generateKeyPair({ bits: bits.value ?? DEFAULT_BITS });
  }
  catch {
    keyPair.value = null;
    failed.value = true;
  }
  finally {
    isGenerating.value = false;
  }
}
</script>

<template>
  <div w-full flex flex-col gap-4>
    <c-card :title="$t('tools.rsa-key-pair-generator.configCardTitle')">
      <div flex flex-col items-start gap-3 sm:flex-row sm:items-end>
        <div>
          <div mb-5px>
            {{ $t('tools.rsa-key-pair-generator.bitsLabel') }}
          </div>
          <n-input-number
            v-model:value="bits"
            :min="MIN_BITS"
            :max="MAX_BITS"
            :step="8"
            :show-button="false"
            w-160px
          />
        </div>

        <c-button type="primary" :loading="isGenerating" :disabled="!isValidBits" @click="handleGenerate">
          {{ isGenerating ? $t('tools.rsa-key-pair-generator.generatingButton') : $t('tools.rsa-key-pair-generator.generateButton') }}
        </c-button>
      </div>

      <div mt-3 text-13px op-70>
        {{ $t('tools.rsa-key-pair-generator.bitsHint') }}
      </div>

      <n-alert v-if="!isValidBits" mt-3 type="warning" :show-icon="false">
        {{ $t('tools.rsa-key-pair-generator.errors.invalidBits') }}
      </n-alert>

      <n-alert v-if="failed" mt-3 type="error">
        {{ $t('tools.rsa-key-pair-generator.errors.generateFailed') }}
      </n-alert>
    </c-card>

    <div flex flex-col gap-4 lg:flex-row lg:items-start>
      <div min-w-0 flex flex-1 flex-col gap-3>
        <div>
          {{ $t('tools.rsa-key-pair-generator.publicKeyLabel') }}
        </div>
        <TextareaCopyable v-if="keyPair" :value="keyPair.publicKeyPem" language="txt" />
        <c-card v-else>
          <div text-13px op-60>
            {{ $t('tools.rsa-key-pair-generator.emptyResult') }}
          </div>
        </c-card>
      </div>

      <div min-w-0 flex flex-1 flex-col gap-3>
        <div>
          {{ $t('tools.rsa-key-pair-generator.privateKeyLabel') }}
        </div>
        <TextareaCopyable v-if="keyPair" :value="keyPair.privateKeyPem" language="txt" />
        <c-card v-else>
          <div text-13px op-60>
            {{ $t('tools.rsa-key-pair-generator.emptyResult') }}
          </div>
        </c-card>
      </div>
    </div>
  </div>
</template>
