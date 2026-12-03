<script setup lang="ts">
import { decodeJwt, splitDuration } from './jwt-parser.service';

const { t } = useI18n();

const rawJwt = ref(
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
);

const decoded = computed(() => {
  if (!rawJwt.value.trim()) {
    return null;
  }

  try {
    return decodeJwt(rawJwt.value.trim());
  }
  catch {
    return null;
  }
});

const hasError = computed(() => Boolean(rawJwt.value.trim()) && !decoded.value);

// 用秒级时钟让「剩余/已过期时间」随页面停留自动刷新
const now = useNow();

const isExpired = computed(() => {
  const exp = decoded.value?.exp;
  return exp !== undefined && exp * 1000 < now.value.getTime();
});

const expiryText = computed(() => {
  const exp = decoded.value?.exp;
  if (exp === undefined) {
    return t('tools.jwt-parser.expiry.none');
  }

  const diffMs = exp * 1000 - now.value.getTime();
  const { unit, n } = splitDuration(diffMs);
  const time = t(`tools.jwt-parser.units.${unit}`, { n });

  return diffMs >= 0
    ? t('tools.jwt-parser.expiry.valid', { time })
    : t('tools.jwt-parser.expiry.expired', { time });
});
</script>

<template>
  <div>
    <c-card>
      <c-input-text
        v-model:value="rawJwt"
        multiline
        raw-text
        monospace
        autofocus
        rows="5"
        :label="$t('tools.jwt-parser.inputLabel')"
        :placeholder="$t('tools.jwt-parser.inputPlaceholder')"
      />

      <div v-if="hasError" mt-2 text-red-500>
        {{ $t('tools.jwt-parser.invalidJwt') }}
      </div>
    </c-card>

    <template v-if="decoded">
      <c-card mt-4 :title="$t('tools.jwt-parser.headerCardTitle')">
        <n-table :single-line="false" size="small">
          <thead>
            <tr>
              <th w-140px>{{ $t('tools.jwt-parser.columns.claim') }}</th>
              <th>{{ $t('tools.jwt-parser.columns.value') }}</th>
              <th w-180px>{{ $t('tools.jwt-parser.columns.description') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in decoded.header" :key="row.claim">
              <td font-mono font-bold>
                {{ row.claim }}
              </td>
              <td whitespace-pre-wrap break-all>
                <span>{{ row.value }}</span>
                <span v-if="row.readableDate" ml-2 op-60>({{ row.readableDate }})</span>
              </td>
              <td op-70>
                {{ row.descriptionKey ? $t(`tools.jwt-parser.claims.${row.descriptionKey}`) : '' }}
              </td>
            </tr>
          </tbody>
        </n-table>
      </c-card>

      <c-card mt-4 :title="$t('tools.jwt-parser.payloadCardTitle')">
        <div mb-3 flex flex-wrap items-center gap-2>
          <span op-70>{{ $t('tools.jwt-parser.expiryLabel') }}</span>
          <n-tag v-if="decoded.exp !== undefined" size="small" round :type="isExpired ? 'error' : 'success'">
            {{ expiryText }}
          </n-tag>
          <span v-else>{{ $t('tools.jwt-parser.expiry.none') }}</span>
        </div>

        <n-table :single-line="false" size="small">
          <thead>
            <tr>
              <th w-140px>{{ $t('tools.jwt-parser.columns.claim') }}</th>
              <th>{{ $t('tools.jwt-parser.columns.value') }}</th>
              <th w-180px>{{ $t('tools.jwt-parser.columns.description') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in decoded.payload" :key="row.claim">
              <td font-mono font-bold>
                {{ row.claim }}
              </td>
              <td whitespace-pre-wrap break-all>
                <span>{{ row.value }}</span>
                <span v-if="row.readableDate" ml-2 op-60>({{ row.readableDate }})</span>
              </td>
              <td op-70>
                {{ row.descriptionKey ? $t(`tools.jwt-parser.claims.${row.descriptionKey}`) : '' }}
              </td>
            </tr>
          </tbody>
        </n-table>

        <n-divider />

        <div mb-2 op-70>
          {{ $t('tools.jwt-parser.rawPayloadLabel') }}
        </div>
        <TextareaCopyable :value="decoded.rawPayloadJson" language="json" />
      </c-card>
    </template>
  </div>
</template>
