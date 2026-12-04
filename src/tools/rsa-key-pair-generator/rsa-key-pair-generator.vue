<script setup lang="ts">
import type { RsaKeyPairPem } from './rsa-key-pair-generator.service';
import TextareaCopyable from '../../components/TextareaCopyable.vue';
import { generateKeyPair } from './rsa-key-pair-generator.service';

const { t } = useI18n();

const bitsOptions = computed(() => [
  { label: t('tools.rsa-key-pair-generator.bits1024'), value: 1024 },
  { label: t('tools.rsa-key-pair-generator.bits2048'), value: 2048 },
  { label: t('tools.rsa-key-pair-generator.bits3072'), value: 3072 },
  { label: t('tools.rsa-key-pair-generator.bits4096'), value: 4096 },
]);

const bits = ref<number>(2048);
const isGenerating = ref(false);
const keyPair = ref<RsaKeyPairPem | null>(null);
const failed = ref(false);

async function handleGenerate() {
  if (isGenerating.value) {
    return;
  }

  isGenerating.value = true;
  failed.value = false;
  try {
    keyPair.value = await generateKeyPair({ bits: bits.value });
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
          <c-select
            v-model:value="bits"
            :clearable="false"
            :label="$t('tools.rsa-key-pair-generator.bitsLabel')"
            :options="bitsOptions"
            w-200px
          />
        </div>

        <c-button type="primary" :loading="isGenerating" @click="handleGenerate">
          {{ isGenerating ? $t('tools.rsa-key-pair-generator.generatingButton') : $t('tools.rsa-key-pair-generator.generateButton') }}
        </c-button>
      </div>

      <div mt-3 text-13px op-70>
        {{ $t('tools.rsa-key-pair-generator.bitsHint') }}
      </div>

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
