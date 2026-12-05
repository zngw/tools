<script setup lang="ts">
import { useThemeVars } from 'naive-ui';
import { IconCode, IconCopy, IconDownload, IconInfoCircle, IconPlayerStop, IconSend } from '@tabler/icons-vue';
import HttpKeyValueEditor from './HttpKeyValueEditor.vue';
import type {
  HttpAuthType,
  HttpBodyMode,
  HttpMethod,
  HttpProxyOptions,
  HttpRequestConfig,
  HttpResponseData,
  KeyValueRow,
} from './http-request.service';
import {
  buildCurlCommand,
  createKeyValueRow,
  formatBytes,
  httpMethods,
  HttpRequestError,
  normalizeRequestUrl,
  sendHttpRequest,
  tryFormatJson,
} from './http-request.service';
import { useCopy } from '@/composable/copy';
import { config } from '@/config';

interface HttpError {
  kind: 'invalidUrl' | 'cors' | 'proxy' | 'network' | 'aborted'
  message?: string
}

interface RequestExample {
  label: string
  method: HttpMethod
  url: string
  bodyMode?: HttpBodyMode
  body?: string
}

const MAX_BODY_CHARS = 200_000;

const { t } = useI18n();
const themeVars = useThemeVars();
const { copy } = useCopy();

const method = ref<HttpMethod>('GET');
const url = ref('https://jsonplaceholder.typicode.com/posts/1');
const requestTab = ref<'params' | 'headers' | 'body' | 'auth'>('params');
const params = ref<KeyValueRow[]>([createKeyValueRow()]);
const headerRows = ref<KeyValueRow[]>([createKeyValueRow()]);
const bodyMode = ref<HttpBodyMode>('none');
const body = ref('');
const formRows = ref<KeyValueRow[]>([createKeyValueRow()]);
const authType = ref<HttpAuthType>('none');
const token = ref('');
const username = ref('');
const password = ref('');

const loading = ref(false);
const response = ref<HttpResponseData | null>(null);
const error = ref<HttpError | null>(null);
const responseTab = ref<'body' | 'headers'>('body');
const pretty = ref(true);

let abortController: AbortController | null = null;

const methodOptions = httpMethods.map(value => ({ label: value, value }));

const bodyModeOptions = computed(() => [
  { value: 'none' as HttpBodyMode, label: t('tools.http-request.body.none') },
  { value: 'json' as HttpBodyMode, label: t('tools.http-request.body.json') },
  { value: 'text' as HttpBodyMode, label: t('tools.http-request.body.text') },
  { value: 'form' as HttpBodyMode, label: t('tools.http-request.body.form') },
]);

const authTypeOptions = computed(() => [
  { value: 'none' as HttpAuthType, label: t('tools.http-request.auth.none') },
  { value: 'bearer' as HttpAuthType, label: t('tools.http-request.auth.bearer') },
  { value: 'basic' as HttpAuthType, label: t('tools.http-request.auth.basic') },
]);

const requestConfig = computed<HttpRequestConfig>(() => ({
  method: method.value,
  url: url.value,
  params: params.value,
  headers: headerRows.value,
  bodyMode: bodyMode.value,
  body: body.value,
  form: formRows.value,
  auth: {
    type: authType.value,
    token: token.value,
    username: username.value,
    password: password.value,
  },
}));

// 代理地址来自构建期环境变量；默认指向内置函数 /api/http-proxy。
// 纯静态部署或本地 pnpm dev 没有函数后端时，内置代理会自动回退为浏览器直连。
const proxyEnabled = computed(() => Boolean(config.httpProxy.url));
const proxyOptions = computed<HttpProxyOptions | undefined>(() =>
  config.httpProxy.url
    ? {
        url: config.httpProxy.url,
        token: config.httpProxy.token || undefined,
        fallback: config.httpProxy.builtin,
      }
    : undefined,
);

// 只有真正经过代理的响应才显示「经代理」，避免纯静态部署时误报。
const viaProxy = computed(() => response.value?.viaProxy === true);

const hintText = computed(() => {
  if (!proxyEnabled.value) {
    return t('tools.http-request.hints.cors');
  }
  if (!config.httpProxy.builtin) {
    return t('tools.http-request.hints.proxyCustom', { url: config.httpProxy.url });
  }
  return t('tools.http-request.hints.proxy', { url: config.httpProxy.url });
});

const examples: RequestExample[] = [
  { label: 'zengwu.com.cn/notify', method: 'GET', url: 'https://zengwu.com.cn/notify' },
];

function countEnabled(rows: KeyValueRow[]): number {
  return rows.filter(row => row.enabled && row.key.trim()).length;
}

const paramsTabLabel = computed(() => {
  const count = countEnabled(params.value);
  return count ? `${t('tools.http-request.tabs.params')} (${count})` : t('tools.http-request.tabs.params');
});

const headersTabLabel = computed(() => {
  const count = countEnabled(headerRows.value);
  return count ? `${t('tools.http-request.tabs.headers')} (${count})` : t('tools.http-request.tabs.headers');
});

const bodyPlaceholder = computed(() =>
  bodyMode.value === 'json'
    ? t('tools.http-request.body.jsonPlaceholder')
    : t('tools.http-request.body.textPlaceholder'),
);

const jsonError = computed(() => {
  if (bodyMode.value !== 'json' || !body.value.trim()) {
    return false;
  }

  try {
    JSON.parse(body.value);
    return false;
  }
  catch {
    return true;
  }
});

const errorText = computed(() => {
  if (!error.value) {
    return '';
  }

  if (error.value.kind === 'invalidUrl') {
    return t('tools.http-request.errors.invalidUrl');
  }
  if (error.value.kind === 'aborted') {
    return t('tools.http-request.errors.aborted');
  }
  if (error.value.kind === 'cors') {
    return t('tools.http-request.errors.cors');
  }
  if (error.value.kind === 'proxy') {
    return t('tools.http-request.errors.proxy');
  }
  return t('tools.http-request.errors.network', { message: error.value.message ?? '' });
});

const bodyTruncated = computed(() => (response.value?.body.length ?? 0) > MAX_BODY_CHARS);

const displayBody = computed(() => {
  const current = response.value;
  if (!current) {
    return '';
  }

  let text = current.body;
  if (pretty.value) {
    const formatted = tryFormatJson(text);
    if (formatted) {
      text = formatted;
    }
  }

  if (text.length > MAX_BODY_CHARS) {
    text = `${text.slice(0, MAX_BODY_CHARS)}\n\n…`;
  }

  return text || t('tools.http-request.response.emptyBody');
});

const bodyPreStyle = computed(() => ({
  backgroundColor: themeVars.value.codeColor,
  color: themeVars.value.textColorBase,
  border: `1px solid ${themeVars.value.borderColor}`,
}));

function applyExample(example: RequestExample) {
  method.value = example.method;
  url.value = example.url;
  bodyMode.value = example.bodyMode ?? 'none';
  body.value = example.body ?? '';
  params.value = [createKeyValueRow()];
  headerRows.value = [createKeyValueRow()];
  formRows.value = [createKeyValueRow()];
  authType.value = 'none';
  token.value = '';
  username.value = '';
  password.value = '';
  requestTab.value = 'params';
  response.value = null;
  error.value = null;
}

async function sendRequest() {
  if (loading.value) {
    return;
  }

  try {
    normalizeRequestUrl(url.value);
  }
  catch {
    error.value = { kind: 'invalidUrl' };
    response.value = null;
    return;
  }

  response.value = null;
  error.value = null;
  responseTab.value = 'body';
  loading.value = true;

  const controller = new AbortController();
  abortController = controller;

  try {
    response.value = await sendHttpRequest(requestConfig.value, controller.signal, proxyOptions.value);
  }
  catch (err) {
    if (controller.signal.aborted) {
      error.value = { kind: 'aborted' };
    }
    else if (err instanceof HttpRequestError) {
      error.value = { kind: err.kind, message: err.message };
    }
    else {
      error.value = { kind: 'network', message: err instanceof Error ? err.message : String(err) };
    }
  }
  finally {
    loading.value = false;
    abortController = null;
  }
}

function cancelRequest() {
  abortController?.abort();
}

function statusTagType(status: number): 'success' | 'info' | 'warning' | 'error' {
  if (status >= 200 && status < 300) {
    return 'success';
  }
  if (status >= 300 && status < 400) {
    return 'info';
  }
  if (status >= 400 && status < 500) {
    return 'warning';
  }
  return 'error';
}

async function copyResponseBody() {
  if (response.value) {
    await copy(response.value.body);
  }
}

async function copyCurl() {
  try {
    const command = buildCurlCommand(requestConfig.value);
    await copy(command, { notificationMessage: t('tools.http-request.curl.copied') });
  }
  catch {
    error.value = { kind: 'invalidUrl' };
  }
}

function downloadResponse() {
  const current = response.value;
  if (!current) {
    return;
  }

  const contentType = current.contentType || 'text/plain';
  const extension = contentType.includes('json')
    ? 'json'
    : contentType.includes('html')
      ? 'html'
      : contentType.includes('xml')
        ? 'xml'
        : 'txt';

  const blob = new Blob([current.body], { type: contentType });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = `response.${extension}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
}

onBeforeUnmount(() => {
  abortController?.abort();
});
</script>

<template>
  <div class="http-request">
    <c-card>
      <div class="request-bar">
        <n-select v-model:value="method" :options="methodOptions" class="method-select" />
        <n-input
          v-model:value="url"
          :placeholder="t('tools.http-request.urlPlaceholder')"
          clearable
          @keyup.enter="sendRequest"
        />
        <n-button type="primary" :loading="loading" :disabled="loading" @click="sendRequest">
          <template #icon>
            <IconSend size="16" />
          </template>
          {{ loading ? t('tools.http-request.sending') : t('tools.http-request.send') }}
        </n-button>
        <n-button v-if="loading" secondary type="error" @click="cancelRequest">
          <template #icon>
            <IconPlayerStop size="16" />
          </template>
          {{ t('tools.http-request.cancel') }}
        </n-button>
      </div>

      <div class="examples">
        <span class="examples-label">{{ t('tools.http-request.examplesLabel') }}</span>
        <n-button
          v-for="example in examples"
          :key="example.label"
          text
          size="small"
          type="primary"
          @click="applyExample(example)"
        >
          {{ example.label }}
        </n-button>
        <n-tag v-if="viaProxy" size="small" type="success" round :title="config.httpProxy.url">
          {{ t('tools.http-request.proxyBadge') }}
        </n-tag>
      </div>

      <n-tabs v-model:value="requestTab" type="line" animated class="request-tabs">
        <n-tab-pane name="params" :tab="paramsTabLabel">
          <HttpKeyValueEditor
            v-model:rows="params"
            :key-placeholder="t('tools.http-request.keyValue.key')"
            :value-placeholder="t('tools.http-request.keyValue.value')"
            :add-label="t('tools.http-request.keyValue.add')"
            :remove-label="t('tools.http-request.keyValue.remove')"
          />
          <p class="hint">
            {{ t('tools.http-request.paramsHint') }}
          </p>
        </n-tab-pane>

        <n-tab-pane name="headers" :tab="headersTabLabel">
          <HttpKeyValueEditor
            v-model:rows="headerRows"
            :key-placeholder="t('tools.http-request.keyValue.key')"
            :value-placeholder="t('tools.http-request.keyValue.value')"
            :add-label="t('tools.http-request.keyValue.add')"
            :remove-label="t('tools.http-request.keyValue.remove')"
          />
          <p class="hint">
            {{ t('tools.http-request.headersHint') }}
          </p>
        </n-tab-pane>

        <n-tab-pane name="body" :tab="t('tools.http-request.tabs.body')">
          <div class="field-row">
            <span class="field-label">{{ t('tools.http-request.body.mode') }}</span>
            <n-radio-group v-model:value="bodyMode" size="small">
              <n-radio-button v-for="option in bodyModeOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </n-radio-button>
            </n-radio-group>
          </div>

          <template v-if="bodyMode === 'json' || bodyMode === 'text'">
            <n-input
              v-model:value="body"
              type="textarea"
              :rows="8"
              :placeholder="bodyPlaceholder"
              class="body-textarea"
            />
            <n-alert v-if="jsonError" type="warning" :bordered="false" class="body-alert">
              {{ t('tools.http-request.body.invalidJson') }}
            </n-alert>
          </template>

          <template v-else-if="bodyMode === 'form'">
            <HttpKeyValueEditor
              v-model:rows="formRows"
              :key-placeholder="t('tools.http-request.keyValue.key')"
              :value-placeholder="t('tools.http-request.keyValue.value')"
              :add-label="t('tools.http-request.keyValue.add')"
              :remove-label="t('tools.http-request.keyValue.remove')"
            />
            <p class="hint">
              {{ t('tools.http-request.body.formHint') }}
            </p>
          </template>

          <p v-else class="hint">
            {{ t('tools.http-request.body.noneHint') }}
          </p>
        </n-tab-pane>

        <n-tab-pane name="auth" :tab="t('tools.http-request.tabs.auth')">
          <div class="field-row">
            <span class="field-label">{{ t('tools.http-request.auth.type') }}</span>
            <n-select v-model:value="authType" :options="authTypeOptions" style="width: 200px" />
          </div>

          <n-input
            v-if="authType === 'bearer'"
            v-model:value="token"
            :placeholder="t('tools.http-request.auth.tokenPlaceholder')"
            type="password"
            show-password-on="click"
          />

          <div v-else-if="authType === 'basic'" class="basic-auth">
            <n-input v-model:value="username" :placeholder="t('tools.http-request.auth.username')" />
            <n-input
              v-model:value="password"
              :placeholder="t('tools.http-request.auth.password')"
              type="password"
              show-password-on="click"
            />
          </div>

          <p class="hint">
            {{ t('tools.http-request.auth.hint') }}
          </p>
        </n-tab-pane>
      </n-tabs>

      <div class="cors-hint">
        <IconInfoCircle size="16" />
        <span>{{ hintText }}</span>
      </div>

      <div class="response">
        <div class="response-head">
          <h3 class="response-title">
            {{ t('tools.http-request.response.title') }}
          </h3>
          <template v-if="response">
            <n-tag :type="statusTagType(response.status)" size="small" round>
              {{ response.status }} {{ response.statusText }}
            </n-tag>
            <span class="response-meta">{{ t('tools.http-request.response.time') }} {{ response.durationMs }} ms</span>
            <span class="response-meta">{{ t('tools.http-request.response.size') }} {{ formatBytes(response.size) }}</span>
          </template>

          <div class="response-actions">
            <n-button v-if="response" quaternary size="small" @click="copyCurl">
              <template #icon>
                <IconCode size="16" />
              </template>
              {{ t('tools.http-request.curl.copy') }}
            </n-button>
            <n-button v-if="response" quaternary size="small" @click="copyResponseBody">
              <template #icon>
                <IconCopy size="16" />
              </template>
              {{ t('tools.http-request.response.copy') }}
            </n-button>
            <n-button v-if="response" quaternary size="small" @click="downloadResponse">
              <template #icon>
                <IconDownload size="16" />
              </template>
              {{ t('tools.http-request.response.download') }}
            </n-button>
          </div>
        </div>

        <div v-if="loading" class="response-placeholder">
          {{ t('tools.http-request.response.loading') }}
        </div>
        <div v-else-if="!response && !error" class="response-placeholder">
          {{ t('tools.http-request.response.empty') }}
        </div>

        <n-alert v-if="error" type="error" :bordered="false" class="response-error">
          {{ errorText }}
        </n-alert>

        <n-tabs v-if="response" v-model:value="responseTab" type="line" class="response-tabs">
          <n-tab-pane name="body" :tab="t('tools.http-request.response.body')">
            <div class="body-toolbar">
              <n-switch v-model:value="pretty" size="small" />
              <span>{{ t('tools.http-request.response.pretty') }}</span>
            </div>
            <pre class="response-body" :style="bodyPreStyle">{{ displayBody }}</pre>
            <p v-if="bodyTruncated" class="hint">
              {{ t('tools.http-request.response.truncated') }}
            </p>
          </n-tab-pane>

          <n-tab-pane
            name="headers"
            :tab="`${t('tools.http-request.response.headers')} (${response.headers.length})`"
          >
            <div v-if="response.headers.length" class="headers-list">
              <div
                v-for="header in response.headers"
                :key="`${header.name}-${header.value}`"
                class="header-row"
              >
                <span class="header-name">{{ header.name }}</span>
                <span class="header-value">{{ header.value }}</span>
              </div>
            </div>
            <p v-else class="hint">
              {{ t('tools.http-request.response.noHeaders') }}
            </p>
          </n-tab-pane>
        </n-tabs>
      </div>
    </c-card>
  </div>
</template>

<style scoped>
.http-request {
  width: 100%;
}

.request-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.request-bar :deep(.n-input) {
  flex: 1 1 240px;
  min-width: 0;
}

.method-select {
  width: 120px;
  flex: 0 0 120px;
}

.examples {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
  margin-top: 10px;
}

.examples-label {
  font-size: 12px;
  opacity: 0.6;
}

.request-tabs {
  margin-top: 12px;
}

.hint {
  margin: 8px 0 0;
  font-size: 12px;
  line-height: 1.6;
  opacity: 0.6;
}

.field-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.field-label {
  font-size: 13px;
  opacity: 0.75;
}

.body-textarea {
  margin-top: 4px;
}

.body-alert {
  margin-top: 8px;
}

.basic-auth {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 8px;
}

@media (max-width: 640px) {
  .basic-auth {
    grid-template-columns: minmax(0, 1fr);
  }
}

.cors-hint {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-top: 16px;
  padding: 8px 12px;
  border-radius: 4px;
  background: rgba(127, 127, 127, 0.08);
  font-size: 12px;
  line-height: 1.6;
  opacity: 0.75;
}

.cors-hint svg {
  flex: 0 0 auto;
  margin-top: 3px;
}

.response {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid rgba(127, 127, 127, 0.15);
}

.response-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.response-title {
  margin: 0;
  font-size: 16px;
  font-weight: 500;
}

.response-meta {
  font-size: 12px;
  opacity: 0.65;
}

.response-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 2px;
  margin-left: auto;
}

.response-placeholder {
  padding: 32px 0;
  text-align: center;
  font-size: 13px;
  opacity: 0.55;
}

.response-error {
  margin-top: 12px;
}

.response-tabs {
  margin-top: 8px;
}

.body-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 12px;
  opacity: 0.75;
}

.response-body {
  max-height: 480px;
  margin: 0;
  padding: 12px;
  border-radius: 4px;
  overflow: auto;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}

.headers-list {
  display: flex;
  flex-direction: column;
}

.header-row {
  display: grid;
  grid-template-columns: minmax(120px, 220px) minmax(0, 1fr);
  gap: 12px;
  padding: 6px 0;
  border-bottom: 1px solid rgba(127, 127, 127, 0.12);
  font-size: 12px;
}

.header-name {
  font-weight: 500;
  word-break: break-all;
}

.header-value {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  word-break: break-all;
  opacity: 0.8;
}
</style>