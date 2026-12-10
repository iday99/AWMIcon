<script setup lang="ts">
import { ref, computed } from 'vue'
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-vue-next'
import type { CropTool, PathPoint } from '../types'
import { t } from '../i18n'

const props = defineProps<{
  previewUrl: string
  imageWidth: number
  imageHeight: number
  imageScale: number
  cropTool: CropTool
  cropBoxStyle: { left: string; top: string; width: string; height: string; borderRadius: string }
  cornerHandleStyle: { tl: { left: string; top: string }; tr: { left: string; top: string }; bl: { left: string; top: string }; br: { left: string; top: string } }
  overlayContainerStyle: { width: string; height: string }
  scaledImageStyle: { width: string; height: string }
  penPathD: string
  pathPoints: PathPoint[]
  selectedPointIndex: number
  pathRotation: number
  pathCenter: { x: number; y: number }
}>()

const emit = defineEmits<{
  (e: 'image-load'): void
  (e: 'crop-mousedown', event: MouseEvent): void
  (e: 'resize-mousedown', event: MouseEvent, handle: string): void
  (e: 'corner-radius-mousedown', event: MouseEvent, corner: 'tl' | 'tr' | 'bl' | 'br'): void
  (e: 'svg-click', event: MouseEvent): void
  (e: 'svg-mousedown', event: MouseEvent): void
  (e: 'path-mousedown', event: MouseEvent): void
  (e: 'point-mousedown', event: MouseEvent, index: number): void
  (e: 'handle-mousedown', event: MouseEvent, index: number, type: 'in' | 'out'): void
  (e: 'rotate-mousedown', event: MouseEvent): void
  (e: 'update:imageScale', value: number): void
  (e: 'fit-scale'): void
}>()

const previewImgRef = ref<HTMLImageElement | null>(null)

defineExpose({ previewImgRef })

const rotateHandleY = computed(() => {
  return props.pathCenter.y - 40
})

const rotateLineY1 = computed(() => {
  return props.pathCenter.y
})

const rotateLineY2 = computed(() => {
  return props.pathCenter.y - 35
})

const sliderRef = ref<HTMLDivElement | null>(null)
const isDragging = ref(false)

function onSliderMouseDown(e: MouseEvent) {
  isDragging.value = true
  updateScale(e)
  window.addEventListener('mousemove', onSliderMouseMove)
  window.addEventListener('mouseup', onSliderMouseUp)
}

function onSliderMouseMove(e: MouseEvent) {
  if (isDragging.value) {
    updateScale(e)
  }
}

function onSliderMouseUp() {
  isDragging.value = false
  window.removeEventListener('mousemove', onSliderMouseMove)
  window.removeEventListener('mouseup', onSliderMouseUp)
}

function updateScale(e: MouseEvent) {
  if (!sliderRef.value) return
  const rect = sliderRef.value.getBoundingClientRect()
  const y = e.clientY - rect.top
  const ratio = Math.max(0, Math.min(1, y / rect.height))
  const newScale = Math.round((1 - ratio) * 99 + 1)
  emit('update:imageScale', newScale)
}

function zoomIn() {
  emit('update:imageScale', Math.min(100, props.imageScale + 10))
}

function zoomOut() {
  emit('update:imageScale', Math.max(1, props.imageScale - 10))
}
</script>

<template>
  <div class="crop-editor">
    <div class="crop-container">
      <div class="image-wrapper">
        <div class="image-scaler">
          <div class="image-container" :style="scaledImageStyle">
            <img 
              ref="previewImgRef"
              :src="previewUrl" 
              :alt="t('crop.previewAlt')"
              class="crop-image"
              :class="{ 'pen-cursor': cropTool === 'pen' }"
              @load="emit('image-load')"
            />
          </div>
          <template v-if="cropTool === 'rect'">
            <div class="crop-overlay">
              <div class="crop-box" :style="cropBoxStyle" @mousedown="emit('crop-mousedown', $event)">
                <div class="crop-grid">
                  <div class="grid-line"></div>
                  <div class="grid-line"></div>
                  <div class="grid-line vertical"></div>
                  <div class="grid-line vertical"></div>
                </div>
                <div class="corner-handle tl" :style="cornerHandleStyle.tl" :title="t('crop.dragTL')" @mousedown="(e) => emit('corner-radius-mousedown', e, 'tl')"></div>
                <div class="corner-handle tr" :style="cornerHandleStyle.tr" :title="t('crop.dragTR')" @mousedown="(e) => emit('corner-radius-mousedown', e, 'tr')"></div>
                <div class="corner-handle bl" :style="cornerHandleStyle.bl" :title="t('crop.dragBL')" @mousedown="(e) => emit('corner-radius-mousedown', e, 'bl')"></div>
                <div class="corner-handle br" :style="cornerHandleStyle.br" :title="t('crop.dragBR')" @mousedown="(e) => emit('corner-radius-mousedown', e, 'br')"></div>
                <div class="resize-handle nw" @mousedown="(e) => emit('resize-mousedown', e, 'nw')"></div>
                <div class="resize-handle n" @mousedown="(e) => emit('resize-mousedown', e, 'n')"></div>
                <div class="resize-handle ne" @mousedown="(e) => emit('resize-mousedown', e, 'ne')"></div>
                <div class="resize-handle w" @mousedown="(e) => emit('resize-mousedown', e, 'w')"></div>
                <div class="resize-handle e" @mousedown="(e) => emit('resize-mousedown', e, 'e')"></div>
                <div class="resize-handle sw" @mousedown="(e) => emit('resize-mousedown', e, 'sw')"></div>
                <div class="resize-handle s" @mousedown="(e) => emit('resize-mousedown', e, 's')"></div>
                <div class="resize-handle se" @mousedown="(e) => emit('resize-mousedown', e, 'se')"></div>
              </div>
            </div>
          </template>
          <template v-else>
            <svg class="pen-overlay" :style="scaledImageStyle" :viewBox="`0 0 ${imageWidth} ${imageHeight}`" @click="emit('svg-click', $event)" @mousedown="emit('svg-mousedown', $event)">
              <path 
                v-if="pathPoints.length >= 3" 
                :d="penPathD" 
                class="pen-path"
                @mousedown.stop="emit('path-mousedown', $event)"
              />
              <g v-for="(point, index) in pathPoints" :key="index">
                <template v-if="point.handleIn">
                  <circle
                    :cx="point.x + point.handleIn.x"
                    :cy="point.y + point.handleIn.y"
                    r="4"
                    class="handle-point"
                    @mousedown.stop="emit('handle-mousedown', $event, index, 'in')"
                  />
                  <line
                    :x1="point.x"
                    :y1="point.y"
                    :x2="point.x + point.handleIn.x"
                    :y2="point.y + point.handleIn.y"
                    class="handle-line"
                  />
                </template>
                <template v-if="point.handleOut">
                  <circle
                    :cx="point.x + point.handleOut.x"
                    :cy="point.y + point.handleOut.y"
                    r="4"
                    class="handle-point"
                    @mousedown.stop="emit('handle-mousedown', $event, index, 'out')"
                  />
                  <line
                    :x1="point.x"
                    :y1="point.y"
                    :x2="point.x + point.handleOut.x"
                    :y2="point.y + point.handleOut.y"
                    class="handle-line"
                  />
                </template>
                <circle
                  :cx="point.x"
                  :cy="point.y"
                  r="6"
                  class="anchor-point"
                  :class="{ selected: selectedPointIndex === index }"
                  @mousedown.stop="emit('point-mousedown', $event, index)"
                />
              </g>
              <g v-if="pathPoints.length >= 3" class="rotate-control">
                <line
                  :x1="pathCenter.x"
                  :y1="rotateLineY1"
                  :x2="pathCenter.x"
                  :y2="rotateLineY2"
                  class="rotate-line"
                />
                <circle
                  :cx="pathCenter.x"
                  :cy="rotateHandleY"
                  r="8"
                  class="rotate-handle"
                  @mousedown.stop="emit('rotate-mousedown', $event)"
                />
              </g>
            </svg>
          </template>
        </div>
        <div class="zoom-slider-container">
          <button class="zoom-btn" @click="zoomIn">
            <ZoomIn :size="16" />
          </button>
          <div class="zoom-slider" ref="sliderRef" @mousedown="onSliderMouseDown">
            <div class="zoom-track">
              <div class="zoom-fill" :style="{ height: imageScale + '%' }"></div>
              <div class="zoom-thumb" :style="{ top: (100 - imageScale) + '%' }"></div>
            </div>
            <span class="zoom-label">{{ imageScale }}%</span>
          </div>
          <button class="zoom-btn" @click="zoomOut">
            <ZoomOut :size="16" />
          </button>
          <button class="zoom-btn fit-btn" @click="emit('fit-scale')" :title="t('crop.fitWindow')">
            <Maximize2 :size="16" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.crop-editor {
  margin: 20px 0;
}

.crop-container {
  background: #f1f5f9;
  border-radius: 8px;
  padding: 16px;
  overflow: auto;
}

.image-wrapper {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.image-scaler {
  position: relative;
  width: 500px;
  height: 400px;
  background: #e2e8f0;
  overflow: auto;
}

.image-container {
  position: relative;
  line-height: 0;
  display: inline-block;
}

.crop-image {
  display: block;
  width: 100%;
  height: 100%;
  user-select: none;
}

.crop-image.pen-cursor {
  cursor: crosshair;
}

.crop-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.crop-box {
  position: absolute;
  border: 2px solid #3b82f6;
  background: rgba(59, 130, 246, 0.1);
  cursor: move;
  pointer-events: auto;
}

.crop-grid {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.grid-line {
  position: absolute;
  background: rgba(59, 130, 246, 0.3);
}

.grid-line:nth-child(1) {
  top: 33.33%;
  left: 0;
  width: 100%;
  height: 1px;
}

.grid-line:nth-child(2) {
  top: 66.66%;
  left: 0;
  width: 100%;
  height: 1px;
}

.grid-line.vertical:nth-child(3) {
  left: 33.33%;
  top: 0;
  width: 1px;
  height: 100%;
}

.grid-line.vertical:nth-child(4) {
  left: 66.66%;
  top: 0;
  width: 1px;
  height: 100%;
}

.corner-handle {
  position: absolute;
  width: 12px;
  height: 12px;
  background: #f59e0b;
  border: 2px solid white;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
  cursor: pointer;
  pointer-events: auto;
  z-index: 2;
}

.corner-handle:hover {
  background: #d97706;
  transform: translate(-50%, -50%) scale(1.2);
}

.resize-handle {
  position: absolute;
  width: 10px;
  height: 10px;
  background: #3b82f6;
  border: 2px solid white;
  border-radius: 2px;
  pointer-events: auto;
}

.resize-handle.nw { top: -5px; left: -5px; cursor: nw-resize; }
.resize-handle.n { top: -5px; left: 50%; transform: translateX(-50%); cursor: n-resize; }
.resize-handle.ne { top: -5px; right: -5px; cursor: ne-resize; }
.resize-handle.w { top: 50%; left: -5px; transform: translateY(-50%); cursor: w-resize; }
.resize-handle.e { top: 50%; right: -5px; transform: translateY(-50%); cursor: e-resize; }
.resize-handle.sw { bottom: -5px; left: -5px; cursor: sw-resize; }
.resize-handle.s { bottom: -5px; left: 50%; transform: translateX(-50%); cursor: s-resize; }
.resize-handle.se { bottom: -5px; right: -5px; cursor: se-resize; }

.pen-overlay {
  position: absolute;
  top: 0;
  left: 0;
  cursor: crosshair;
}

.pen-path {
  fill: rgba(59, 130, 246, 0.2);
  stroke: #3b82f6;
  stroke-width: 2;
}

.anchor-point {
  fill: #3b82f6;
  stroke: white;
  stroke-width: 2;
  cursor: move;
}

.anchor-point.selected {
  fill: #ef4444;
  stroke: white;
}

.handle-point {
  fill: #f59e0b;
  stroke: white;
  stroke-width: 1;
  cursor: move;
}

.handle-line {
  stroke: #f59e0b;
  stroke-width: 1;
  pointer-events: none;
}

.rotate-control {
  pointer-events: none;
}

.rotate-line {
  stroke: #8b5cf6;
  stroke-width: 2;
  pointer-events: none;
}

.rotate-handle {
  fill: #8b5cf6;
  stroke: white;
  stroke-width: 2;
  cursor: grab;
  pointer-events: auto;
}

.rotate-handle:active {
  cursor: grabbing;
}

.zoom-slider-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
}

.zoom-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  color: #64748b;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.15s;
}

.zoom-btn:hover {
  color: #3b82f6;
  border-color: #3b82f6;
  background: #eff6ff;
}

.fit-btn {
  margin-top: 2px;
}

.zoom-slider {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  height: 200px;
  cursor: ns-resize;
}

.zoom-track {
  position: relative;
  width: 4px;
  height: 160px;
  background: #e2e8f0;
  border-radius: 2px;
}

.zoom-fill {
  position: absolute;
  bottom: 0;
  width: 100%;
  background: #3b82f6;
  border-radius: 2px;
}

.zoom-thumb {
  position: absolute;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 12px;
  height: 12px;
  background: #3b82f6;
  border: 2px solid white;
  border-radius: 50%;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
}

.zoom-label {
  font-size: 11px;
  font-weight: 500;
  color: #64748b;
}
</style>
