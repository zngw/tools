<script setup lang="ts">
import { IconCurrentLocation, IconSearch, IconWorldSearch } from '@tabler/icons-vue';
import TextareaCopyable from '@/components/TextareaCopyable.vue';
import { useCopy } from '@/composable/copy';
import type { IpQueryResult } from './ip-query.service';
import { IP_QUERY_ENDPOINT, IpQueryError, queryIp } from './ip-query.service';

const { t } = useI18n();

const ipInput = ref('');
const loading = ref(false);
const error = ref('');
const record = ref<IpQueryResult | null>(null);

let controller: AbortController | undefined;

const { copy, isJustCopied } = useCopy({ source: () => record.value?.query ?? '' });

const rawJson = computed(() => (record.value ? JSON.stringify(record.value.raw, null, 2) : ''));

const rows = computed(() => {
  const result = record.value;
  if (!result) {
    return [];
  }

  return [
    { label: t('tools.ip-query.fields.query'), value: result.query || '—', mono: true },
    { label: t('tools.ip-query.fields.country'), value: result.country || '—' },
    { label: t('tools.ip-query.fields.province'), value: result.province || '—' },
    { label: t('tools.ip-query.fields.city'), value: result.city || '—' },
    { label: t('tools.ip-query.fields.district'), value: result.district || '—' },
    { label: t('tools.ip-query.fields.isp'), value: result.isp || '—' },
    { label: t('tools.ip-query.fields.status'), value: result.msg || '—' },
  ];
});

async function lookup() {
  controller?.abort();
  const current = new AbortController();
  controller = current;

  loading.value = true;
  error.value = '';

  try {
    const result = await queryIp(ipInput.value, current.signal);
    if (result.result !== 0) {
      record.value = null;
      error.value = t('tools.ip-query.errors.api', { message: result.msg || t('tools.ip-query.errors.unknown') });
      return;
    }
    record.value = result;
  }
  catch (cause) {
    if (current.signal.aborted) {
      return;
    }

    record.value = null;
    if (cause instanceof IpQueryError) {
      if (cause.kind === 'http') {
        error.value = t('tools.ip-query.errors.http', { status: cause.status ?? 0 });
      }
      else {
        error.value = t(`tools.ip-query.errors.${cause.kind}`);
      }
    }
    else {
      error.value = t('tools.ip-query.errors.network');
    }
  }
  finally {
    if (controller === current) {
      loading.value = false;
    }
  }
}

function lookupMyIp() {
  ipInput.value = '';
  lookup();
}

function reset() {
  controller?.abort();
  controller = undefined;
  ipInput.value = '';
  record.value = null;
  error.value = '';
  loading.value = false;
}

onMounted(() => lookup());

onBeforeUnmount(() => controller?.abort());
</script>

<template>
  <div w-full flex flex-col gap-4>
    <c-card :title="$t('tools.ip-query.queryCardTitle')">
      <div flex flex-wrap items-end gap-3>
        <c-input-text
          v-model:value="ipInput"
          class="min-w-260px flex-1"
          monospace
          :label="$t('tools.ip-query.inputLabel')"
          :placeholder="$t('tools.ip-query.inputPlaceholder')"
          @keyup.enter="lookup"
        />

        <div class="actions">
          <c-button type="primary" :disabled="loading" @click="lookup">
            <IconSearch size="18" />
            {{ loading ? $t('tools.ip-query.querying') : $t('tools.ip-query.query') }}
          </c-button>
          <c-button :disabled="loading" @click="lookupMyIp">
            <IconCurrentLocation size="18" />
            {{ $t('tools.ip-query.myIp') }}
          </c-button>
          <c-button v-if="record || error" :disabled="loading" @click="reset">
            {{ $t('tools.ip-query.reset') }}
          </c-button>
        </div>
      </div>

      <div mt-2 text-12px op-60>
        {{ $t('tools.ip-query.hint') }}
      </div>
      <div mt-1 text-12px op-60>
        {{ $t('tools.ip-query.endpointLabel') }}:
        <a :href="IP_QUERY_ENDPOINT" target="_blank" rel="noopener noreferrer" class="endpoint-link">{{ IP_QUERY_ENDPOINT }}</a>
      </div>

      <n-alert v-if="error" mt-3 type="error" :title="$t('tools.ip-query.errorTitle')">
        {{ error }}
      </n-alert>
    </c-card>

    <c-card v-if="record" :title="$t('tools.ip-query.resultCardTitle')">
      <div mb-3 flex flex-wrap items-center gap-2>
        <span class="result-ip">{{ record.query }}</span>
        <n-tag type="success" round size="small">
          {{ $t('tools.ip-query.success') }}
        </n-tag>
        <c-button size="small" @click="copy()">
          {{ isJustCopied ? $t('tools.ip-query.copiedIp') : $t('tools.ip-query.copyIp') }}
        </c-button>
      </div>

      <n-table :single-line="false" size="small">
        <tbody>
          <tr v-for="row in rows" :key="row.label">
            <td w-160px align-top font-bold>
              {{ row.label }}
            </td>
            <td :class="{ 'font-mono break-all': row.mono }" class="whitespace-pre-wrap break-all">
              {{ row.value }}
            </td>
          </tr>
        </tbody>
      </n-table>
    </c-card>

    <c-card v-else-if="loading" :title="$t('tools.ip-query.resultCardTitle')">
      <div flex items-center justify-center gap-2 py-10 op-60>
        <n-spin size="small" />
        {{ $t('tools.ip-query.querying') }}
      </div>
    </c-card>

    <c-card v-else-if="!error" :title="$t('tools.ip-query.resultCardTitle')">
      <div flex flex-col items-center justify-center gap-2 py-10 text-center op-60>
        <IconWorldSearch size="48" />
        <div>{{ $t('tools.ip-query.empty') }}</div>
      </div>
    </c-card>

    <c-card v-if="record" :title="$t('tools.ip-query.rawCardTitle')">
      <TextareaCopyable :value="rawJson" language="json" wrap />
    </c-card>
  </div>
</template>

<style scoped>
.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding-bottom: 1px;
}

.result-ip {
  font-family: 'Fira Code', 'JetBrains Mono', Consolas, 'Courier New', monospace;
  font-size: 18px;
  font-weight: 600;
  word-break: break-all;
}

.endpoint-link {
  color: #2080f0;
  text-decoration: none;
}

.endpoint-link:hover {
  text-decoration: underline;
}
</style>