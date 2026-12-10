<script setup lang="ts">
import { ref, watch } from 'vue'
import { sizes } from '../types'
import { createIco, downloadIco } from '../utils/icoGenerator'
import { useCropTool } from '../composables/useCropTool'
import { t } from '../i18n'

import ImageUploader from './ImageUploader.vue'
import ImagePreview from './ImagePreview.vue'
import CropControls from './CropControls.vue'
import CropEditor from './CropEditor.vue'
import SizeSelector from './SizeSelector.vue'

const cropEditorRef = ref<{ previewImgRef: typeof previewImgRef } | null>(null)

const imageWidth = ref(0)
const imageHeight = ref(0)

const crop = useCropTool({ imageWidth, imageHeight })

const {
  cropX, cropY, cropW, cropH,
  selectedRatio, customWidth, customHeight,
  cornerRadiusTL, cornerRadiusTR, cornerRadiusBR, cornerRadiusBL,
  imageScale, cropTool, pathPoints, selectedPointIndex,
  previewImgRef, svgPathInput,
  pathRotation, pathScale, pathCenter,
  cropSizeText, cropBoxStyle, cornerHandleStyle, overlayContainerStyle, scaledImageStyle,
  penPathD, thumbnailStyle,
  initCropArea, onRatioClick, onCropMouseDown, onResizeMouseDown, onCornerRadiusMouseDown,
  onSvgClick, onSvgMouseDown, onPathMouseDown,
  onPointMouseDown, onHandleMouseDown, onRotateMouseDown,
  deleteSelectedPoint, clearPath, scalePath, fitScaleToViewport, downloadSvgPath, copySvgPath,
  onSvgFileChange, importFromInput, createCroppedImageWithPen
} = crop

void cropX; void cropY; void cropW; void cropH; void previewImgRef; void svgPathInput;

const fileInput = ref<HTMLInputElement | null>(null)
const previewUrl = ref('')
const fileName = ref('')
const fileSize = ref('')
const hasFile = ref(false)
const showSuccess = ref(false)

let currentFile: File | null = null

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
}

function handleFile(file: File) {
  currentFile = file
  const reader = new FileReader()
  reader.onload = (e) => {
    const img = new Image()
    img.onload = () => {
      previewUrl.value = e.target?.result as string
      fileName.value = file.name
      fileSize.value = formatFileSize(file.size)
      imageWidth.value = img.naturalWidth
      imageHeight.value = img.naturalHeight
      hasFile.value = true
      showSuccess.value = false
    }
    img.src = e.target?.result as string
  }
  reader.readAsDataURL(file)
}

function onImageLoad() {
  if (cropEditorRef.value?.previewImgRef) {
    previewImgRef.value = cropEditorRef.value.previewImgRef
  }
  // 上传后自动把整张图缩放到裁剪窗口内，无需手动拖拉缩放条
  fitScaleToViewport()
  setTimeout(initCropArea, 50)
}

watch(selectedRatio, () => {
  if (hasFile.value) initCropArea()
})
watch([customWidth, customHeight], () => {
  if (hasFile.value) initCropArea()
})

function changeFile() {
  fileInput.value?.click()
}

function onFileChange(e: Event) {
  const target = e.target as HTMLInputElement
  if (target.files && target.files.length > 0) {
    handleFile(target.files[0])
  }
}

function convert() {
  if (!currentFile) return
  
  const selectedSizes = sizes.filter(s => s.checked).map(s => s.value)
  if (selectedSizes.length === 0) {
    alert(t('app.selectSizeAlert'))
    return
  }

  const canvas = createCroppedImageWithPen(
    cornerRadiusTL.value,
    cornerRadiusTR.value,
    cornerRadiusBR.value,
    cornerRadiusBL.value
  )
  if (!canvas) return
   
  const icoData = createIco(canvas, selectedSizes)
  const outputName = fileName.value.replace(/\.(png|jpe?g|gif|webp|bmp)$/i, '.ico')
  downloadIco(icoData, outputName)
  showSuccess.value = true
}
</script>

<template>
  <div class="container">
    <header class="header">
      <h1 class="title">{{ t('app.title') }}</h1>
      <p class="subtitle">{{ t('app.subtitle') }}</p>
    </header>

    <input 
      ref="fileInput"
      type="file" 
      accept="image/png,image/jpeg,image/gif,image/webp,image/bmp"
      @change="onFileChange"
      style="display: none"
    >

    <ImageUploader 
      v-if="!hasFile"
      @file-selected="handleFile"
    />

    <div v-if="hasFile" class="preview-section">
      <ImagePreview
        :preview-url="previewUrl"
        :file-name="fileName"
        :file-size="fileSize"
        :image-width="imageWidth"
        :image-height="imageHeight"
        :thumbnail-style="thumbnailStyle"
        @change-file="changeFile"
      />

      <CropControls
        v-model="cropTool"
        v-model:custom-width="customWidth"
        v-model:custom-height="customHeight"
        v-model:corner-radius-t-l="cornerRadiusTL"
        v-model:corner-radius-t-r="cornerRadiusTR"
        v-model:corner-radius-b-l="cornerRadiusBL"
        v-model:corner-radius-b-r="cornerRadiusBR"
        v-model:image-scale="imageScale"
        :selected-ratio="selectedRatio"
        :image-width="imageWidth"
        :image-height="imageHeight"
        :crop-size-text="cropSizeText"
        :path-points="pathPoints"
        :selected-point-index="selectedPointIndex"
        :path-scale="pathScale"
        @ratio-click="onRatioClick"
        @delete-point="deleteSelectedPoint"
        @clear-path="clearPath"
        @scale-path="scalePath"
        @download-svg="downloadSvgPath"
        @copy-svg="copySvgPath"
        @svg-file-change="onSvgFileChange"
        @import-path="importFromInput"
      />

      <CropEditor
        ref="cropEditorRef"
        :preview-url="previewUrl"
        :image-width="imageWidth"
        :image-height="imageHeight"
        :image-scale="imageScale"
        :crop-tool="cropTool"
        :crop-box-style="cropBoxStyle"
        :corner-handle-style="cornerHandleStyle"
        :overlay-container-style="overlayContainerStyle"
        :scaled-image-style="scaledImageStyle"
        :pen-path-d="penPathD"
        :path-points="pathPoints"
        :selected-point-index="selectedPointIndex"
        :path-rotation="pathRotation"
        :path-center="pathCenter"
        @image-load="onImageLoad"
        @crop-mousedown="onCropMouseDown"
        @resize-mousedown="onResizeMouseDown"
        @corner-radius-mousedown="onCornerRadiusMouseDown"
        @svg-click="onSvgClick"
        @svg-mousedown="onSvgMouseDown"
        @path-mousedown="onPathMouseDown"
        @point-mousedown="onPointMouseDown"
        @handle-mousedown="onHandleMouseDown"
        @rotate-mousedown="onRotateMouseDown"
        @update:image-scale="imageScale = $event"
        @fit-scale="fitScaleToViewport"
      />

      <SizeSelector :sizes="sizes" />

      <button class="convert-btn" @click="convert">
        <svg viewBox="0 0 24 24" fill="currentColor" class="btn-icon">
          <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
        </svg>
        {{ t('app.convert') }}
      </button>

      <div v-if="showSuccess" class="success-message">
        <svg viewBox="0 0 24 24" fill="currentColor" class="success-icon">
          <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
        </svg>
        {{ t('app.success') }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.container {
  max-width: 600px;
  margin: 0 auto;
  padding: 40px 24px;
}

.header {
  text-align: center;
  margin-bottom: 32px;
}

.title {
  font-size: 28px;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 8px 0;
}

.subtitle {
  font-size: 14px;
  color: #64748b;
  margin: 0;
}

.preview-section {
  margin-top: 28px;
}

.convert-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  margin-top: 20px;
  padding: 14px 24px;
  font-size: 15px;
  font-weight: 600;
  color: white;
  background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%);
  border: none;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.convert-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

.convert-btn:active {
  transform: translateY(0);
}

.btn-icon {
  width: 20px;
  height: 20px;
}

.success-message {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 16px;
  padding: 12px;
  background: #f0fdf4;
  border: 1px solid #86efac;
  border-radius: 8px;
  color: #166534;
  font-size: 14px;
  font-weight: 500;
}

.success-icon {
  width: 20px;
  height: 20px;
  color: #22c55e;
}
</style>
