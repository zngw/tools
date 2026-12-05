<script setup lang="ts">
import { IconPlus, IconTrash } from '@tabler/icons-vue';
import type { KeyValueRow } from './http-request.service';
import { createKeyValueRow } from './http-request.service';

const props = withDefaults(
  defineProps<{
    rows: KeyValueRow[]
    keyPlaceholder?: string
    valuePlaceholder?: string
    addLabel?: string
    removeLabel?: string
  }>(),
  {
    keyPlaceholder: '',
    valuePlaceholder: '',
    addLabel: 'Add',
    removeLabel: 'Remove',
  },
);

const emit = defineEmits<{
  'update:rows': [rows: KeyValueRow[]]
}>();

function updateRow(index: number, patch: Partial<KeyValueRow>) {
  const rows = props.rows.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row));
  emit('update:rows', rows);
}

function addRow() {
  emit('update:rows', [...props.rows, createKeyValueRow()]);
}

function removeRow(index: number) {
  emit('update:rows', props.rows.filter((_, rowIndex) => rowIndex !== index));
}
</script>

<template>
  <div class="kv-editor">
    <div v-for="(row, index) in rows" :key="row.id" class="kv-row">
      <n-checkbox
        :checked="row.enabled"
        :title="row.key || undefined"
        @update:checked="value => updateRow(index, { enabled: value })"
      />
      <n-input
        :value="row.key"
        :placeholder="keyPlaceholder"
        @update:value="value => updateRow(index, { key: value })"
      />
      <n-input
        :value="row.value"
        :placeholder="valuePlaceholder"
        @update:value="value => updateRow(index, { value })"
      />
      <n-button quaternary circle size="small" :title="removeLabel" @click="removeRow(index)">
        <template #icon>
          <IconTrash size="16" />
        </template>
      </n-button>
    </div>

    <n-button dashed size="small" class="kv-add" @click="addRow">
      <template #icon>
        <IconPlus size="16" />
      </template>
      {{ addLabel }}
    </n-button>
  </div>
</template>

<style scoped>
.kv-editor {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.kv-row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) minmax(0, 1.4fr) auto;
  align-items: center;
  gap: 8px;
}

.kv-add {
  align-self: flex-start;
}
</style>