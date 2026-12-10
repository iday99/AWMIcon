<script setup lang="ts">
import { ref } from 'vue'
import { t } from '../i18n'

const emit = defineEmits<{
  (e: 'file-selected', file: File): void
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const isDragover = ref(false)

function handleFile(file: File) {
  const supportedTypes = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/bmp']
  if (!supportedTypes.includes(file.type)) {
    alert(t('upload.unsupported'))
    return
  }
  emit('file-selected', file)
}

function triggerFileInput() {
  fileInput.value?.click()
}

function onFileChange(e: Event) {
  const target = e.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    handleFile(target.files[0])
  }
}

function onDrop(e: DragEvent) {
  e.preventDefault()
  isDragover.value = false
  const files = e.dataTransfer?.files
  const supportedTypes = ['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/bmp']
  if (files && files.length > 0 && supportedTypes.includes(files[0].type)) {
    handleFile(files[0])
  }
}
</script>

<template>
  <div 
    class="upload-area"
    :class="{ 'dragover': isDragover }"
    @click="triggerFileInput"
    @dragover.prevent="isDragover = true"
    @dragleave="isDragover = false"
    @drop="onDrop"
  >
    <input 
      ref="fileInput"
      type="file" 
      accept="image/png,image/jpeg,image/gif,image/webp,image/bmp"
      @change="onFileChange"
      style="display: none"
    >
    <div class="upload-icon">
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM14 13v4h-4v-4H7l5-5 5 5h-3z"/>
      </svg>
    </div>
    <p class="upload-text">{{ t('upload.text') }}</p>
    <p class="upload-hint">{{ t('upload.hintFormats') }}</p>
    <p class="upload-hint">{{ t('upload.hintSize') }}</p>
  </div>
</template>

<style scoped>
.upload-area {
  border: 2px dashed #e2e8f0;
  border-radius: 16px;
  padding: 48px 24px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;
  background: #fafbfc;
}

.upload-area:hover {
  border-color: #3b82f6;
  background: #f0f7ff;
}

.upload-area.dragover {
  border-color: #3b82f6;
  background: #e0edff;
  transform: scale(1.01);
}

.upload-icon {
  width: 64px;
  height: 64px;
  margin: 0 auto 16px;
  background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%);
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.upload-icon svg {
  width: 32px;
  height: 32px;
}

.upload-text {
  font-size: 15px;
  font-weight: 600;
  color: #334155;
  margin: 0 0 6px 0;
}

.upload-hint {
  font-size: 13px;
  color: #94a3b8;
  margin: 0;
}
</style>
