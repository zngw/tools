<script setup lang="ts">
import type { RsaDigestAlgorithm, RsaSignatureErrorCode, RsaSignatureResult } from './rsa-signature.service';
import InputCopyable from '../../components/InputCopyable.vue';
import TextareaCopyable from '../../components/TextareaCopyable.vue';
import { RsaSignatureError, rsaDecryptWithPublicKey, rsaSign, rsaVerify } from './rsa-signature.service';

const { t } = useI18n();

// 选项文案走语言包，切换语言时自动更新
const digestOptions = computed(() => [
  { label: t('tools.rsa-signature.digestSha1'), value: 'sha1' },
  { label: t('tools.rsa-signature.digestSha256'), value: 'sha256' },
  { label: t('tools.rsa-signature.digestSha384'), value: 'sha384' },
  { label: t('tools.rsa-signature.digestSha512'), value: 'sha512' },
]);

const privateKeyPem = ref('');
const signContent = ref('');
const signAlgorithm = ref<RsaDigestAlgorithm>('sha256');
const signResult = ref<RsaSignatureResult | null>(null);
const signError = ref<RsaSignatureErrorCode | null>(null);

const publicKeyPem = ref('');
const verifyContent = ref('');
const signatureInput = ref('');
const verifyAlgorithm = ref<RsaDigestAlgorithm>('sha256');
const verifyPassed = ref<boolean | null>(null);
const verifyError = ref<RsaSignatureErrorCode | null>(null);

const decryptPublicKeyPem = ref('');
const cipherInput = ref('');
const plainResult = ref('');
const decryptError = ref<RsaSignatureErrorCode | null>(null);

function errorText(code: RsaSignatureErrorCode | null): string {
  return code ? t(`tools.rsa-signature.errors.${code}`) : '';
}

function handleSign() {
  signError.value = null;
  signResult.value = null;
  try {
    signResult.value = rsaSign({
      privateKeyPem: privateKeyPem.value,
      content: signContent.value,
      algorithm: signAlgorithm.value,
    });
  }
  catch (error) {
    signError.value = error instanceof RsaSignatureError ? error.code : 'signFailed';
  }
}

function handleVerify() {
  verifyError.value = null;
  verifyPassed.value = null;
  try {
    verifyPassed.value = rsaVerify({
      publicKeyPem: publicKeyPem.value,
      content: verifyContent.value,
      signature: signatureInput.value,
      algorithm: verifyAlgorithm.value,
    });
  }
  catch (error) {
    verifyError.value = error instanceof RsaSignatureError ? error.code : 'invalidSignature';
  }
}

function handlePublicDecrypt() {
  decryptError.value = null;
  plainResult.value = '';
  try {
    plainResult.value = rsaDecryptWithPublicKey({
      publicKeyPem: decryptPublicKeyPem.value,
      cipher: cipherInput.value,
    });
  }
  catch (error) {
    decryptError.value = error instanceof RsaSignatureError ? error.code : 'decryptFailed';
  }
}
</script>

<template>
  <div w-full flex flex-col gap-4>
    <c-card :title="$t('tools.rsa-signature.signCardTitle')">
      <div flex flex-col gap-4 md:flex-row md:items-start>
        <div min-w-0 flex flex-1 flex-col gap-3>
          <c-input-text
            v-model:value="privateKeyPem"
            multiline
            raw-text
            monospace
            :rows="6"
            :label="$t('tools.rsa-signature.privateKeyLabel')"
            :placeholder="$t('tools.rsa-signature.privateKeyPlaceholder')"
          />
          <c-input-text
            v-model:value="signContent"
            multiline
            raw-text
            :rows="4"
            :label="$t('tools.rsa-signature.contentLabel')"
            :placeholder="$t('tools.rsa-signature.contentPlaceholder')"
          />
          <c-select
            v-model:value="signAlgorithm"
            :clearable="false"
            :label="$t('tools.rsa-signature.digestLabel')"
            :options="digestOptions"
          />
          <div>
            <c-button type="primary" @click="handleSign">
              {{ $t('tools.rsa-signature.signButton') }}
            </c-button>
          </div>
        </div>

        <div min-w-0 flex flex-1 flex-col gap-3>
          <div>
            {{ $t('tools.rsa-signature.signatureLabel') }}
          </div>
          <n-alert v-if="signError" type="error">
            {{ errorText(signError) }}
          </n-alert>
          <template v-else-if="signResult">
            <TextareaCopyable :value="signResult.base64" language="txt" />
            <div>
              {{ $t('tools.rsa-signature.signatureHexLabel') }}
            </div>
            <InputCopyable :value="signResult.hex" />
          </template>
          <div v-else text-13px op-60>
            {{ $t('tools.rsa-signature.resultPlaceholder') }}
          </div>
        </div>
      </div>
    </c-card>

    <c-card :title="$t('tools.rsa-signature.verifyCardTitle')">
      <div flex flex-col gap-4 md:flex-row md:items-start>
        <div min-w-0 flex flex-1 flex-col gap-3>
          <c-input-text
            v-model:value="publicKeyPem"
            multiline
            raw-text
            monospace
            :rows="6"
            :label="$t('tools.rsa-signature.publicKeyLabel')"
            :placeholder="$t('tools.rsa-signature.publicKeyPlaceholder')"
          />
          <c-input-text
            v-model:value="verifyContent"
            multiline
            raw-text
            :rows="4"
            :label="$t('tools.rsa-signature.contentLabel')"
            :placeholder="$t('tools.rsa-signature.contentPlaceholder')"
          />
          <c-input-text
            v-model:value="signatureInput"
            multiline
            raw-text
            monospace
            :rows="3"
            :label="$t('tools.rsa-signature.signatureInputLabel')"
            :placeholder="$t('tools.rsa-signature.signatureInputPlaceholder')"
          />
          <c-select
            v-model:value="verifyAlgorithm"
            :clearable="false"
            :label="$t('tools.rsa-signature.digestLabel')"
            :options="digestOptions"
          />
          <div>
            <c-button type="info" @click="handleVerify">
              {{ $t('tools.rsa-signature.verifyButton') }}
            </c-button>
          </div>
        </div>

        <div min-w-0 flex flex-1 flex-col gap-3>
          <div>
            {{ $t('tools.rsa-signature.verifyResultLabel') }}
          </div>
          <n-alert v-if="verifyError" type="error">
            {{ errorText(verifyError) }}
          </n-alert>
          <n-alert v-else-if="verifyPassed === true" type="success">
            {{ $t('tools.rsa-signature.verifyPass') }}
          </n-alert>
          <n-alert v-else-if="verifyPassed === false" type="error">
            {{ $t('tools.rsa-signature.verifyFail') }}
          </n-alert>
          <div v-else text-13px op-60>
            {{ $t('tools.rsa-signature.resultPlaceholder') }}
          </div>
        </div>
      </div>
    </c-card>

    <c-card :title="$t('tools.rsa-signature.publicDecryptCardTitle')">
      <div flex flex-col gap-4 md:flex-row md:items-start>
        <div min-w-0 flex flex-1 flex-col gap-3>
          <c-input-text
            v-model:value="decryptPublicKeyPem"
            multiline
            raw-text
            monospace
            :rows="6"
            :label="$t('tools.rsa-signature.publicKeyLabel')"
            :placeholder="$t('tools.rsa-signature.publicKeyPlaceholder')"
          />
          <c-input-text
            v-model:value="cipherInput"
            multiline
            raw-text
            monospace
            :rows="4"
            :label="$t('tools.rsa-signature.cipherLabel')"
            :placeholder="$t('tools.rsa-signature.cipherPlaceholder')"
          />
          <div>
            <c-button type="warning" @click="handlePublicDecrypt">
              {{ $t('tools.rsa-signature.publicDecryptButton') }}
            </c-button>
          </div>
        </div>

        <div min-w-0 flex flex-1 flex-col gap-3>
          <div>
            {{ $t('tools.rsa-signature.plainLabel') }}
          </div>
          <n-alert v-if="decryptError" type="error">
            {{ errorText(decryptError) }}
          </n-alert>
          <TextareaCopyable v-else-if="plainResult" :value="plainResult" language="txt" />
          <div v-else text-13px op-60>
            {{ $t('tools.rsa-signature.resultPlaceholder') }}
          </div>
        </div>
      </div>
    </c-card>

    <div text-13px op-70>
      {{ $t('tools.rsa-signature.hint') }}
    </div>
  </div>
</template>
