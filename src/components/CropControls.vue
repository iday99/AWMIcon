<script setup lang="ts">
import { ref } from 'vue'
import { cropRatios } from '../types'
import type { CropTool, PathPoint } from '../types'
import { Trash2, X, ZoomOut, ZoomIn, RotateCcw, Download, Copy, Upload } from 'lucide-vue-next'
import { t } from '../i18n'

const props = defineProps<{
  selectedRatio: string
  customWidth: number
  customHeight: number
  cornerRadiusTL: number
  cornerRadiusTR: number
  cornerRadiusBL: number
  cornerRadiusBR: number
  imageScale: number
  imageWidth: number
  imageHeight: number
  cropSizeText: string
  selectedPointIndex: number
  pathPoints: PathPoint[]
  pathScale: number
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: CropTool): void
  (e: 'update:customWidth', value: number): void
  (e: 'update:customHeight', value: number): void
  (e: 'update:cornerRadiusTL', value: number): void
  (e: 'update:cornerRadiusTR', value: number): void
  (e: 'update:cornerRadiusBL', value: number): void
  (e: 'update:cornerRadiusBR', value: number): void
  (e: 'update:imageScale', value: number): void
  (e: 'ratio-click', value: string): void
  (e: 'delete-point'): void
  (e: 'clear-path'): void
  (e: 'scale-path', scale: number): void
  (e: 'download-svg'): void
  (e: 'copy-svg'): void
  (e: 'svg-file-change', event: Event): void
  (e: 'import-path'): void
}>()

const cropTool = defineModel<CropTool>({ default: 'rect' })

const svgPathInputRef = ref<HTMLInputElement | null>(null)

function onSvgFileChange(event: Event) {
  emit('svg-file-change', event)
}

function importFromInput() {
  if (svgPathInputRef.value) {
    emit('import-path')
  }
}
</script>

<template>
  <div class="crop-section">
    <div class="section-header">
      <div class="section-title">{{ t('crop.settings') }}</div>
      <div class="crop-tool-switch">
        <button
          class="tool-btn"
          :class="{ active: cropTool === 'rect' }"
          @click="cropTool = 'rect'"
        >
          {{ t('crop.rect') }}
        </button>
        <button
          class="tool-btn"
          :class="{ active: cropTool === 'pen' }"
          @click="cropTool = 'pen'"
        >
          {{ t('crop.pen') }}
        </button>
      </div>
      <div class="crop-size-display">{{ cropSizeText }}</div>
    </div>

    <div class="crop-controls">
      <template v-if="cropTool === 'rect'">
        <div class="control-group">
          <label class="control-label">{{ t('crop.ratio') }}</label>
          <div class="ratio-buttons">
            <button
              v-for="r in cropRatios"
              :key="r.value"
              class="ratio-btn"
              :class="{ active: selectedRatio === r.value }"
              @click="emit('ratio-click', r.value)"
            >
              {{ r.value === 'custom' ? t('crop.custom') : r.label }}
            </button>
          </div>
        </div>

        <div v-if="selectedRatio === 'custom'" class="control-group custom-size">
          <label class="control-label">{{ t('crop.customSize') }}</label>
          <div class="size-inputs">
            <input 
              type="number" 
              :value="customWidth"
              @input="emit('update:customWidth', Number(($event.target as HTMLInputElement).value))"
              min="1"
              class="size-input"
            >
            <span class="size-separator">×</span>
            <input 
              type="number" 
              :value="customHeight"
              @input="emit('update:customHeight', Number(($event.target as HTMLInputElement).value))"
              min="1"
              class="size-input"
            >
          </div>
        </div>
      </template>

      <template v-else>
        <div class="pen-toolbar">
          <div class="toolbar-group">
            <button class="toolbar-btn" @click="emit('delete-point')" :disabled="selectedPointIndex < 0" :title="t('crop.deletePoint')">
              <Trash2 :size="16" />
            </button>
            <button class="toolbar-btn" @click="emit('clear-path')" :title="t('crop.clearPath')">
              <X :size="16" />
            </button>
          </div>
          <div class="toolbar-divider"></div>
          <div class="toolbar-group scale-group">
            <button class="toolbar-btn" @click="emit('scale-path', 0.9)" :title="t('crop.zoomOut')">
              <ZoomOut :size="16" />
            </button>
            <span class="scale-value">{{ (pathScale * 100).toFixed(0) }}%</span>
            <button class="toolbar-btn" @click="emit('scale-path', 1.1)" :title="t('crop.zoomIn')">
              <ZoomIn :size="16" />
            </button>
            <button class="toolbar-btn" @click="emit('scale-path', 1)" :title="t('crop.reset')">
              <RotateCcw :size="16" />
            </button>
          </div>
          <div class="toolbar-divider"></div>
          <div class="toolbar-group">
            <button class="toolbar-btn" @click="emit('download-svg')" :title="t('crop.exportSvg')">
              <Download :size="16" />
            </button>
            <button class="toolbar-btn" @click="emit('copy-svg')" :title="t('crop.copyPath')">
              <Copy :size="16" />
            </button>
            <label class="toolbar-btn" :title="t('crop.importSvg')">
              <Upload :size="16" />
              <input type="file" accept=".svg" @change="onSvgFileChange" style="display: none">
            </label>
          </div>
        </div>
        <div class="import-section">
          <input 
            ref="svgPathInputRef"
            type="text" 
            class="path-input"
            :placeholder="t('crop.pastePath')"
          >
          <button class="pen-btn import-btn" @click="importFromInput">{{ t('crop.import') }}</button>
        </div>
      </template>

      <div v-if="cropTool === 'rect'" class="control-group">
        <label class="control-label">{{ t('crop.cornerRadius') }}</label>
        <div class="corner-radius-grid">
          <div class="corner-input">
            <span class="corner-label">TL</span>
            <input 
              type="number" 
              :value="cornerRadiusTL"
              @input="emit('update:cornerRadiusTL', Number(($event.target as HTMLInputElement).value))"
              min="0" 
              :max="Math.min(imageWidth, imageHeight) / 2"
              class="corner-input-field"
            >
          </div>
          <div class="corner-input">
            <span class="corner-label">TR</span>
            <input 
              type="number" 
              :value="cornerRadiusTR"
              @input="emit('update:cornerRadiusTR', Number(($event.target as HTMLInputElement).value))"
              min="0" 
              :max="Math.min(imageWidth, imageHeight) / 2"
              class="corner-input-field"
            >
          </div>
          <div class="corner-input">
            <span class="corner-label">BL</span>
            <input 
              type="number" 
              :value="cornerRadiusBL"
              @input="emit('update:cornerRadiusBL', Number(($event.target as HTMLInputElement).value))"
              min="0" 
              :max="Math.min(imageWidth, imageHeight) / 2"
              class="corner-input-field"
            >
          </div>
          <div class="corner-input">
            <span class="corner-label">BR</span>
            <input 
              type="number" 
              :value="cornerRadiusBR"
              @input="emit('update:cornerRadiusBR', Number(($event.target as HTMLInputElement).value))"
              min="0" 
              :max="Math.min(imageWidth, imageHeight) / 2"
              class="corner-input-field"
            >
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.crop-section {
  margin-top: 24px;
  padding: 20px;
  background: white;
  border-radius: 14px;
  border: 1px solid #e2e8f0;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  color: #475569;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.crop-size-display {
  font-size: 13px;
  font-weight: 600;
  color: #3b82f6;
  background: #eff6ff;
  padding: 4px 10px;
  border-radius: 4px;
}

.crop-tool-switch {
  display: flex;
  gap: 4px;
}

.tool-btn {
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 500;
  color: #475569;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.15s;
}

.tool-btn:hover {
  background: #e0edff;
  border-color: #3b82f6;
}

.tool-btn.active {
  background: #3b82f6;
  border-color: #3b82f6;
  color: white;
}

.pen-tools {
  display: flex;
  gap: 6px;
}

.pen-btn {
  padding: 6px 10px;
  font-size: 12px;
  font-weight: 500;
  color: #475569;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.15s;
}

.pen-btn:hover:not(:disabled) {
  background: #e0edff;
  border-color: #3b82f6;
}

.pen-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pen-hint {
  font-size: 11px;
  color: #94a3b8;
  margin-top: 4px;
}

.pen-toolbar {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px;
  background: #f8fafc;
  border-radius: 6px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}

.toolbar-group {
  display: flex;
  align-items: center;
  gap: 2px;
}

.toolbar-divider {
  width: 1px;
  height: 18px;
  background: #e2e8f0;
  margin: 0 4px;
}

.toolbar-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 0;
  color: #64748b;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.15s;
}

.toolbar-btn:hover:not(:disabled) {
  color: #3b82f6;
  border-color: #3b82f6;
  background: #eff6ff;
}

.toolbar-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.toolbar-btn label {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  cursor: pointer;
}

.scale-group {
  gap: 2px;
}

.scale-value {
  font-size: 11px;
  font-weight: 500;
  color: #64748b;
  min-width: 36px;
  text-align: center;
}

.import-section {
  display: flex;
  gap: 8px;
  align-items: center;
}

.import-row {
  display: flex;
  gap: 8px;
  align-items: center;
}

.path-input {
  flex: 1;
  padding: 6px 10px;
  font-size: 12px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  outline: none;
}

.path-input:focus {
  border-color: #3b82f6;
}

.control-group {
  margin-bottom: 16px;
}

.control-label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: #475569;
  margin-bottom: 8px;
}

.ratio-buttons {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.ratio-btn {
  padding: 6px 12px;
  font-size: 13px;
  font-weight: 500;
  color: #475569;
  background: #f1f5f9;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.15s;
}

.ratio-btn:hover {
  background: #e0edff;
  border-color: #3b82f6;
}

.ratio-btn.active {
  background: #3b82f6;
  border-color: #3b82f6;
  color: white;
}

.custom-size .size-inputs {
  display: flex;
  align-items: center;
  gap: 8px;
}

.size-input {
  width: 80px;
  padding: 6px 10px;
  font-size: 13px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  outline: none;
}

.size-input:focus {
  border-color: #3b82f6;
}

.size-separator {
  color: #64748b;
}

.slider-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.slider {
  flex: 1;
  height: 6px;
  -webkit-appearance: none;
  background: #e2e8f0;
  border-radius: 3px;
  outline: none;
}

.slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 16px;
  height: 16px;
  background: #3b82f6;
  border-radius: 50%;
  cursor: pointer;
}

.slider-value {
  font-size: 13px;
  font-weight: 600;
  color: #3b82f6;
  min-width: 45px;
}

.corner-radius-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.corner-input {
  display: flex;
  align-items: center;
  gap: 6px;
}

.corner-label {
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
}

.corner-input-field {
  width: 60px;
  padding: 4px 8px;
  font-size: 12px;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  outline: none;
}

.corner-input-field:focus {
  border-color: #3b82f6;
}
</style>
