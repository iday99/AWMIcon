<script setup lang="ts">
import { t } from '../i18n'

defineProps<{
  previewUrl: string
  fileName: string
  fileSize: string
  imageWidth: number
  imageHeight: number
  thumbnailStyle: { width: string; height: string; borderRadius: string }
}>()

const emit = defineEmits<{
  (e: 'change-file'): void
}>()
</script>

<template>
  <div class="preview-card">
    <div class="preview-image-wrapper" :style="thumbnailStyle">
      <img :src="previewUrl" :alt="t('preview.alt')" class="preview-image">
    </div>
    <div class="preview-info">
      <div class="file-name">{{ fileName }}</div>
      <div class="file-meta">
        <span class="meta-item">
          <svg viewBox="0 0 24 24" fill="currentColor" class="meta-icon">
            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z"/>
          </svg>
          {{ imageWidth }} × {{ imageHeight }}
        </span>
        <span class="meta-item">
          <svg viewBox="0 0 24 24" fill="currentColor" class="meta-icon">
            <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm4 18H6V4h7v5h5v11z"/>
          </svg>
          {{ fileSize }}
        </span>
      </div>
      <span class="change-file" @click="emit('change-file')">{{ t('preview.change') }}</span>
    </div>
  </div>
</template>

<style scoped>
.preview-card {
  display: flex;
  gap: 20px;
  padding: 20px;
  background: #f8fafc;
  border-radius: 14px;
  border: 1px solid #e2e8f0;
}

.preview-image-wrapper {
  width: 100px;
  height: 100px;
  flex-shrink: 0;
  background: white;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 1px solid #e2e8f0;
}

.preview-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.preview-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.file-name {
  font-size: 14px;
  font-weight: 600;
  color: #1e293b;
  word-break: break-all;
  margin-bottom: 8px;
}

.file-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 10px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  color: #64748b;
}

.meta-icon {
  width: 16px;
  height: 16px;
  opacity: 0.7;
}

.change-file {
  font-size: 13px;
  color: #3b82f6;
  cursor: pointer;
  font-weight: 500;
}

.change-file:hover {
  text-decoration: underline;
}
</style>
