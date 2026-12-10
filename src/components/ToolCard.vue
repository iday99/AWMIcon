<script setup lang="ts">
import { t } from '../i18n'

defineProps<{
  title: string
  description: string
  icon: string
  coming?: boolean
  active?: boolean
}>()

const emit = defineEmits<{
  (e: 'click'): void
}>()
</script>

<template>
  <div 
    class="tool-card" 
    :class="{ coming: coming, active: active }"
    @click="!coming && emit('click')"
  >
    <div class="card-icon">{{ icon }}</div>
    <div class="card-content">
      <h3 class="card-title">{{ title }}</h3>
      <p class="card-desc">{{ description }}</p>
    </div>
    <div v-if="coming" class="coming-overlay">
      <span class="coming-text">{{ t('tool.comingSoon') }}</span>
    </div>
    <div v-if="active" class="active-badge">
      <svg viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
      </svg>
      {{ t('tool.inUse') }}
    </div>
  </div>
</template>

<style scoped>
.tool-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}

.tool-card:hover:not(.coming) {
  border-color: #3b82f6;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
  transform: translateY(-2px);
}

.tool-card.active {
  border-color: #3b82f6;
  background: #eff6ff;
}

.tool-card.coming {
  opacity: 0.7;
  cursor: default;
}

.card-icon {
  font-size: 32px;
  flex-shrink: 0;
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8fafc;
  border-radius: 12px;
}

.tool-card.active .card-icon {
  background: white;
}

.card-content {
  flex: 1;
  min-width: 0;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 4px 0;
}

.card-desc {
  font-size: 13px;
  color: #64748b;
  margin: 0;
  line-height: 1.4;
}

.coming-overlay {
  position: absolute;
  top: 12px;
  right: 12px;
}

.coming-text {
  font-size: 11px;
  font-weight: 600;
  color: white;
  background: #f59e0b;
  padding: 4px 8px;
  border-radius: 4px;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.active-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 600;
  color: #3b82f6;
  background: white;
  padding: 4px 8px;
  border-radius: 4px;
}
</style>
