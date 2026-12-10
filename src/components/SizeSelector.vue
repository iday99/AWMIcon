<script setup lang="ts">
import type { SizeOption } from '../types'
import { t } from '../i18n'

defineProps<{
  sizes: SizeOption[]
}>()
</script>

<template>
  <div class="sizes-section">
    <div class="section-title">{{ t('size.selectOutput') }}</div>
    <div class="sizes-grid">
      <label 
        v-for="size in sizes" 
        :key="size.value" 
        class="size-option"
      >
        <input 
          type="checkbox" 
          v-model="size.checked"
        >
        <span class="size-label">{{ size.label }}</span>
      </label>
    </div>
  </div>
</template>

<style scoped>
.sizes-section {
  margin-top: 16px;
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.sizes-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-top: 12px;
}

.size-option {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.15s;
}

.size-option:hover {
  background: #f0f7ff;
  border-color: #3b82f6;
}

.size-option input[type="checkbox"] {
  width: 16px;
  height: 16px;
  accent-color: #3b82f6;
}

.size-label {
  font-size: 13px;
  font-weight: 500;
  color: #475569;
}
</style>
