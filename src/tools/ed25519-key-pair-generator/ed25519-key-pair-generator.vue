<script setup lang="ts">
import type { Ed25519ErrorCode, Ed25519KeyPair, Ed25519SignatureResult } from './ed25519-key-pair-generator.service';
import InputCopyable from '../../components/InputCopyable.vue';
import TextareaCopyable from '../../components/TextareaCopyable.vue';
import { Ed25519Error, ed25519Sign, ed25519Verify, generateEd25519KeyPair } from './ed25519-key-pair-generator.service';

const { t } = useI18n();

const keyPair = ref<Ed25519KeyPair | null>(null);
const failed = ref(false);

function handleGenerate() {
  failed.value = false;
  try {
    keyPair.value = generateEd25519KeyPair();
  }
  catch {
    keyPair.value = null;
    failed.value = true;
  }
}

const message = ref('');
const privateKeyInput = ref('');
const publicKeyInput = ref('');
const signatureInput = ref('');

const signResult = ref<Ed25519SignatureResult | null>(null);
const signError = ref<Ed25519ErrorCode | null>(null);
const verifyPassed = ref<boolean | null>(null);
const verifyError = ref<Ed25519ErrorCode | null>(null);

function errorText(code: Ed25519ErrorCode | null): string {
  return code ? t(`tools.ed25519-key-pair-generator.errors.${code}`) : '';
}

function handleSign() {
  signError.value = null;
  signResult.value = null;
  try {
    signResult.value = ed25519Sign({ privateKey: privateKeyInput.value, message: message.value });
  }
  catch (error) {
    signError.value = error instanceof Ed25519Error ? error.code : 'signFailed';
  }
}

function handleVerify() {
  verifyError.value = null;
  verifyPassed.value = null;
  try {
    verifyPassed.value = ed25519Verify({
      publicKey: publicKeyInput.value,
      message: message.value,
      signature: signatureInput.value,
    });
  }
  catch (error) {
    verifyError.value = error instanceof Ed25519Error ? error.code : 'invalidSignature';
  }
}

// 把上方生成的密钥一键填入签名 / 验签卡片
function useGeneratedKeys() {
  if (!keyPair.value) {
    return;
  }
  privateKeyInput.value = keyPair.value.privateKeyPem;
  publicKeyInput.value = keyPair.value.publicKeyPem;
}
</script>

<template>
  <div w-full flex flex-col gap-4>
    <c-card :title="$t('tools.ed25519-key-pair-generator.generateCardTitle')">
      <div flex flex-wrap items-center gap-3>
        <c-button type="primary" @click="handleGenerate">
          {{ $t('tools.ed25519-key-pair-generator.generateButton') }}
        </c-button>
        <div text-13px op-70>
          {{ $t('tools.ed25519-key-pair-generator.generateHint') }}
        </div>
      </div>

      <n-alert v-if="failed" mt-3 type="error">
        {{ $t('tools.ed25519-key-pair-generator.errors.generateFailed') }}
      </n-alert>
    </c-card>

    <div flex flex-col gap-4 lg:flex-row lg:items-start>
      <div min-w-0 flex flex-1 flex-col gap-3>
        <div>
          {{ $t('tools.ed25519-key-pair-generator.publicKeyLabel') }}
        </div>
        <template v-if="keyPair">
          <TextareaCopyable :value="keyPair.publicKeyPem" language="txt" />
          <div>
            {{ $t('tools.ed25519-key-pair-generator.publicKeyHexLabel') }}
          </div>
          <InputCopyable :value="keyPair.publicKeyHex" />
          <div>
            {{ $t('tools.ed25519-key-pair-generator.publicKeyBase64Label') }}
          </div>
          <InputCopyable :value="keyPair.publicKeyBase64" />
        </template>
        <c-card v-else>
          <div text-13px op-60>
            {{ $t('tools.ed25519-key-pair-generator.emptyResult') }}
          </div>
        </c-card>
      </div>

      <div min-w-0 flex flex-1 flex-col gap-3>
        <div>
          {{ $t('tools.ed25519-key-pair-generator.privateKeyLabel') }}
        </div>
        <template v-if="keyPair">
          <TextareaCopyable :value="keyPair.privateKeyPem" language="txt" />
          <div>
            {{ $t('tools.ed25519-key-pair-generator.privateKeyHexLabel') }}
          </div>
          <InputCopyable :value="keyPair.privateKeyHex" />
          <div>
            {{ $t('tools.ed25519-key-pair-generator.privateKeyBase64Label') }}
          </div>
          <InputCopyable :value="keyPair.privateKeyBase64" />
        </template>
        <c-card v-else>
          <div text-13px op-60>
            {{ $t('tools.ed25519-key-pair-generator.emptyResult') }}
          </div>
        </c-card>
      </div>
    </div>

    <c-card :title="$t('tools.ed25519-key-pair-generator.signCardTitle')">
      <div flex flex-col gap-4 md:flex-row md:items-start>
        <div min-w-0 flex flex-1 flex-col gap-3>
          <div flex flex-wrap gap-2>
            <c-button size="small" :disabled="!keyPair" @click="useGeneratedKeys">
              {{ $t('tools.ed25519-key-pair-generator.useGeneratedKeys') }}
            </c-button>
          </div>

          <c-input-text
            v-model:value="message"
            multiline
            raw-text
            :rows="4"
            :label="$t('tools.ed25519-key-pair-generator.messageLabel')"
            :placeholder="$t('tools.ed25519-key-pair-generator.messagePlaceholder')"
          />
          <c-input-text
            v-model:value="privateKeyInput"
            multiline
            raw-text
            monospace
            :rows="4"
            :label="$t('tools.ed25519-key-pair-generator.privateKeyInputLabel')"
            :placeholder="$t('tools.ed25519-key-pair-generator.privateKeyInputPlaceholder')"
          />
          <c-input-text
            v-model:value="publicKeyInput"
            multiline
            raw-text
            monospace
            :rows="3"
            :label="$t('tools.ed25519-key-pair-generator.publicKeyInputLabel')"
            :placeholder="$t('tools.ed25519-key-pair-generator.publicKeyInputPlaceholder')"
          />
          <c-input-text
            v-model:value="signatureInput"
            multiline
            raw-text
            monospace
            :rows="3"
            :label="$t('tools.ed25519-key-pair-generator.signatureInputLabel')"
            :placeholder="$t('tools.ed25519-key-pair-generator.signatureInputPlaceholder')"
          />

          <div flex flex-wrap gap-2>
            <c-button type="primary" @click="handleSign">
              {{ $t('tools.ed25519-key-pair-generator.signButton') }}
            </c-button>
            <c-button type="info" @click="handleVerify">
              {{ $t('tools.ed25519-key-pair-generator.verifyButton') }}
            </c-button>
          </div>
        </div>

        <div min-w-0 flex flex-1 flex-col gap-3>
          <div>
            {{ $t('tools.ed25519-key-pair-generator.resultLabel') }}
          </div>

          <n-alert v-if="signError" type="error">
            {{ errorText(signError) }}
          </n-alert>
          <template v-else-if="signResult">
            <div>
              {{ $t('tools.ed25519-key-pair-generator.signatureLabel') }}
            </div>
            <TextareaCopyable :value="signResult.base64" language="txt" wrap />
            <div>
              {{ $t('tools.ed25519-key-pair-generator.signatureHexLabel') }}
            </div>
            <TextareaCopyable :value="signResult.hex" language="txt" wrap />
          </template>

          <n-alert v-if="verifyError" type="error">
            {{ errorText(verifyError) }}
          </n-alert>
          <n-alert v-else-if="verifyPassed === true" type="success">
            {{ $t('tools.ed25519-key-pair-generator.verifyPass') }}
          </n-alert>
          <n-alert v-else-if="verifyPassed === false" type="error">
            {{ $t('tools.ed25519-key-pair-generator.verifyFail') }}
          </n-alert>

          <div v-if="!signResult && !signError && verifyPassed === null && !verifyError" text-13px op-60>
            {{ $t('tools.ed25519-key-pair-generator.resultPlaceholder') }}
          </div>
        </div>
      </div>
    </c-card>

    <div text-13px op-70>
      {{ $t('tools.ed25519-key-pair-generator.hint') }}
    </div>
  </div>
</template>
