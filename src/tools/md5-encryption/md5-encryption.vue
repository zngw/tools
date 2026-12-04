<script setup lang="ts">
import { emptyMd5Results, md5 } from './md5-encryption.service';
import type { Md5Results } from './md5-encryption.service';

const { t } = useI18n();

const textInput = ref('');
const results = ref<Md5Results>({ ...emptyMd5Results });
const errorMessage = ref('');

function encrypt() {
  errorMessage.value = '';

  if (textInput.value === '') {
    results.value = { ...emptyMd5Results };
    errorMessage.value = t('tools.md5-encryption.emptyInput');
    return;
  }

  try {
    results.value = md5(textInput.value);
  }
  catch {
    results.value = { ...emptyMd5Results };
    errorMessage.value = t('tools.md5-encryption.encryptError');
  }
}

function clearAll() {
  textInput.value = '';
  results.value = { ...emptyMd5Results };
  errorMessage.value = '';
}
</script>

<template>
  <div w-full>
    <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
      <c-card class="flex flex-col" :title="$t('tools.md5-encryption.inputCardTitle')">
        <div>
          <c-input-text
            v-model:value="textInput"
            multiline
            raw-text
            rows="10"
            :label="$t('tools.md5-encryption.inputLabel')"
            :placeholder="$t('tools.md5-encryption.inputPlaceholder')"
          />
        </div>

        <n-divider />

        <div flex flex-wrap gap-2>
          <c-button type="primary" @click="encrypt">
            {{ $t('tools.md5-encryption.encryptButton') }}
          </c-button>
          <c-button @click="clearAll">
            {{ $t('tools.md5-encryption.clearButton') }}
          </c-button>
        </div>
      </c-card>

      <c-card :title="$t('tools.md5-encryption.resultsCardTitle')">
        <div v-if="errorMessage" mb-3 text-red-500>
          {{ errorMessage }}
        </div>

        <div flex flex-col gap-3>
          <InputCopyable
            :value="results.hex32Upper"
            readonly
            monospace
            :label="$t('tools.md5-encryption.label32Upper')"
            :placeholder="$t('tools.md5-encryption.resultPlaceholder32Upper')"
          />
          <InputCopyable
            :value="results.hex32Lower"
            readonly
            monospace
            :label="$t('tools.md5-encryption.label32Lower')"
            :placeholder="$t('tools.md5-encryption.resultPlaceholder32Lower')"
          />
          <InputCopyable
            :value="results.hex16Upper"
            readonly
            monospace
            :label="$t('tools.md5-encryption.label16Upper')"
            :placeholder="$t('tools.md5-encryption.resultPlaceholder16Upper')"
          />
          <InputCopyable
            :value="results.hex16Lower"
            readonly
            monospace
            :label="$t('tools.md5-encryption.label16Lower')"
            :placeholder="$t('tools.md5-encryption.resultPlaceholder16Lower')"
          />
        </div>
      </c-card>
    </div>

    <div mt-4 flex flex-col gap-3>
      <div text-sm op-70>
        {{ $t('tools.md5-encryption.notes') }}
      </div>

      <n-alert type="warning" :show-icon="false" :title="$t('tools.md5-encryption.securityNoteTitle')">
        {{ $t('tools.md5-encryption.securityNote') }}
      </n-alert>
    </div>
  </div>
</template>
