import { ref, computed, onMounted, onUnmounted, type Ref, type ComputedRef } from 'vue'
import { cropRatios, type PathPoint, type CropTool } from '../types'
import { 
  parseSvgPath, 
  exportSvgPath, 
  getPathBounds, 
  drawPath, 
  isPointInPath, 
  fitPathToBounds,
  parseSvgFile
} from '../utils/svgPath'

/** 裁剪窗口的显示尺寸（与 CropEditor 的 .image-scaler 保持一致） */
export const EDITOR_VIEWPORT = { width: 500, height: 400 }

export interface UseCropToolOptions {
  imageWidth: Ref<number>
  imageHeight: Ref<number>
}

export interface UseCropToolReturn {
  cropX: Ref<number>
  cropY: Ref<number>
  cropW: Ref<number>
  cropH: Ref<number>
  selectedRatio: Ref<string>
  customWidth: Ref<number>
  customHeight: Ref<number>
  cornerRadiusTL: Ref<number>
  cornerRadiusTR: Ref<number>
  cornerRadiusBR: Ref<number>
  cornerRadiusBL: Ref<number>
  imageScale: Ref<number>
  cropTool: Ref<CropTool>
  pathPoints: Ref<PathPoint[]>
  selectedPointIndex: Ref<number>
  previewImgRef: Ref<HTMLImageElement | null>
  svgPathInput: Ref<HTMLInputElement | null>
  pathRotation: Ref<number>
  pathScale: Ref<number>
  pathCenter: ComputedRef<{ x: number; y: number }>
  
  cropSizeText: ComputedRef<string>
  cropBoxStyle: ComputedRef<{ left: string; top: string; width: string; height: string; borderRadius: string }>
  cornerHandleStyle: ComputedRef<{ tl: { left: string; top: string }; tr: { left: string; top: string }; bl: { left: string; top: string }; br: { left: string; top: string } }>
  overlayContainerStyle: ComputedRef<{ width: string; height: string }>
  scaledImageStyle: ComputedRef<{ width: string; height: string }>
  penPathD: ComputedRef<string>
  thumbnailStyle: ComputedRef<{ width: string; height: string; borderRadius: string }>
  
  initCropArea: () => void
  getSelectedRatioValue: () => number | null
  onRatioClick: (value: string) => void
  onCropMouseDown: (e: MouseEvent) => void
  onResizeMouseDown: (e: MouseEvent, handle: string) => void
  onCornerRadiusMouseDown: (e: MouseEvent, corner: 'tl' | 'tr' | 'bl' | 'br') => void
  onSvgClick: (e: MouseEvent) => void
  onSvgMouseDown: (e: MouseEvent) => void
  onPathMouseDown: (e: MouseEvent) => void
  onPointMouseDown: (e: MouseEvent, index: number) => void
  onHandleMouseDown: (e: MouseEvent, pointIndex: number, type: 'in' | 'out') => void
  onRotateMouseDown: (e: MouseEvent) => void
  deleteSelectedPoint: () => void
  clearPath: () => void
  scalePath: (scaleFactor: number) => void
  fitScaleToViewport: () => void
  downloadSvgPath: () => void
  copySvgPath: () => void
  onSvgFileChange: (e: Event) => void
  importFromInput: () => void
  createCroppedImage: () => HTMLCanvasElement | null
  createCroppedImageWithPen: (
    cornerTL: number,
    cornerTR: number,
    cornerBR: number,
    cornerBL: number
  ) => HTMLCanvasElement | null
  getImageCoords: (e: MouseEvent) => { x: number; y: number } | null
}

export function useCropTool(options: UseCropToolOptions): UseCropToolReturn {
  const { imageWidth, imageHeight } = options
   
  const previewImgRef = ref<HTMLImageElement | null>(null)
  const svgPathInput = ref<HTMLInputElement | null>(null)
  
  let isDragging = false
  let isResizing = false
  let resizeHandle = ''
  let isAdjustingCorner = false
  let activeCorner: 'tl' | 'tr' | 'bl' | 'br' = 'tl'
  let dragStartX = 0
  let dragStartY = 0
  let cropStartX = 0
  let cropStartY = 0
  let cropStartW = 0
  let cropStartH = 0
  let isDraggingPoint = false
  let isDraggingHandle = false
  let dragHandleType: 'in' | 'out' | '' = ''
  let isDraggingPath = false
  let hasDragged = false
  
  const cropX = ref(0)
  const cropY = ref(0)
  const cropW = ref(100)
  const cropH = ref(100)
  
  const selectedRatio = ref('1:1')
  const customWidth = ref(1)
  const customHeight = ref(1)
  const cornerRadiusTL = ref(0)
  const cornerRadiusTR = ref(0)
  const cornerRadiusBR = ref(0)
  const cornerRadiusBL = ref(0)
  const imageScale = ref(100)
  
  const cropTool = ref<CropTool>('rect')
  const pathPoints = ref<PathPoint[]>([])
  const selectedPointIndex = ref(-1)
  const pathRotation = ref(0)
  const pathScale = ref(1)
  
  let isRotating = false
  let rotateStartAngle = 0
  let rotateStartRotation = 0
  
  const cropSizeText = computed(() => {
    return `${Math.round(cropW.value)} × ${Math.round(cropH.value)}`
  })
  
  const cropBoxStyle = computed(() => {
    const offset = imageOffset.value
    return {
      left: (offset.x + cropX.value * offset.scale) + 'px',
      top: (offset.y + cropY.value * offset.scale) + 'px',
      width: (cropW.value * offset.scale) + 'px',
      height: (cropH.value * offset.scale) + 'px',
      borderRadius: `${cornerRadiusTL.value * offset.scale}px ${cornerRadiusTR.value * offset.scale}px ${cornerRadiusBR.value * offset.scale}px ${cornerRadiusBL.value * offset.scale}px`,
    }
  })

  // 圆角拖拽手柄落在圆角弧的中点（45° 方向），半径 r 的圆角弧中点距两边的距离为 r*(1-√2/2)
  const cornerHandleStyle = computed(() => {
    const s = imageOffset.value.scale
    const d = Math.SQRT1_2 // √2/2
    const w = cropW.value * s
    const h = cropH.value * s
    const p = (r: number) => r * s * (1 - d)
    return {
      tl: { left: p(cornerRadiusTL.value) + 'px', top: p(cornerRadiusTL.value) + 'px' },
      tr: { left: (w - p(cornerRadiusTR.value)) + 'px', top: p(cornerRadiusTR.value) + 'px' },
      bl: { left: p(cornerRadiusBL.value) + 'px', top: (h - p(cornerRadiusBL.value)) + 'px' },
      br: { left: (w - p(cornerRadiusBR.value)) + 'px', top: (h - p(cornerRadiusBR.value)) + 'px' },
    }
  })

  const OVERLAY_SIZE = 500

  const overlayContainerStyle = computed(() => {
    return {
      width: OVERLAY_SIZE + 'px',
      height: OVERLAY_SIZE + 'px',
    }
  })
  
  const scaledImageStyle = computed(() => {
    const zoomScale = imageScale.value / 100
    return {
      width: (imageWidth.value * zoomScale) + 'px',
      height: (imageHeight.value * zoomScale) + 'px',
    }
  })

  const imageOffset = computed(() => {
    const zoomScale = imageScale.value / 100
    return {
      x: 0,
      y: 0,
      scale: zoomScale
    }
  })
  
  const penPathD = computed(() => {
    if (pathPoints.value.length < 3) return ''
    return exportSvgPath(pathPoints.value)
  })
  
  const pathCenter = computed(() => {
    if (pathPoints.value.length < 3) {
      return { x: imageWidth.value / 2, y: imageHeight.value / 2 }
    }
    const bounds = getPathBounds(pathPoints.value)
    return {
      x: (bounds.minX + bounds.maxX) / 2,
      y: (bounds.minY + bounds.maxY) / 2
    }
  })
  
  const thumbnailStyle = computed(() => {
    const maxSize = 100
    const ratio = cropW.value / cropH.value
    let w = maxSize
    let h = maxSize
    if (ratio > 1) {
      h = maxSize / ratio
    } else {
      w = maxSize * ratio
    }
    const hasCornerRadius = cornerRadiusTL.value > 0 || cornerRadiusTR.value > 0 || cornerRadiusBR.value > 0 || cornerRadiusBL.value > 0
    if (!hasCornerRadius) {
      return { width: w + 'px', height: h + 'px', borderRadius: '0px' }
    }
    const scale = imageScale.value / 100
    const thumbScale = w / (cropW.value * scale)
    return {
      width: w + 'px',
      height: h + 'px',
      borderRadius: `${cornerRadiusTL.value * thumbScale}px ${cornerRadiusTR.value * thumbScale}px ${cornerRadiusBR.value * thumbScale}px ${cornerRadiusBL.value * thumbScale}px`,
    }
  })
  
  function getImageCoords(e: MouseEvent): { x: number; y: number } | null {
    const offset = imageOffset.value
    return {
      x: e.offsetX / offset.scale,
      y: e.offsetY / offset.scale,
    }
  }
   
  function initCropArea() {
    const imgW = imageWidth.value
    const imgH = imageHeight.value
    const ratio = getSelectedRatioValue()
    
    let w = imgW
    let h = imgH
    
    if (ratio !== null) {
      if (imgW / imgH > ratio) {
        w = imgH * ratio
        h = imgH
      } else {
        w = imgW
        h = imgW / ratio
      }
    } else {
      w = Math.min(customWidth.value, imgW)
      h = Math.min(customHeight.value, imgH)
    }
    
    cropX.value = (imgW - w) / 2
    cropY.value = (imgH - h) / 2
    cropW.value = w
    cropH.value = h
  }
  
  function getSelectedRatioValue(): number | null {
    if (selectedRatio.value === 'custom') {
      return null
    }
    const ratio = cropRatios.find(r => r.value === selectedRatio.value)
    return ratio?.ratio ?? 1
  }
  
  function onRatioClick(value: string) {
    if (value === 'custom') {
      customWidth.value = Math.round(cropW.value)
      customHeight.value = Math.round(cropH.value)
    }
    selectedRatio.value = value
  }
  
  function onCropMouseDown(e: MouseEvent) {
    if (cropTool.value === 'pen') return
    e.preventDefault()
    e.stopPropagation()
    isDragging = true
    dragStartX = e.clientX
    dragStartY = e.clientY
    cropStartX = cropX.value
    cropStartY = cropY.value
  }
  
  function onResizeMouseDown(e: MouseEvent, handle: string) {
    e.preventDefault()
    e.stopPropagation()
    isResizing = true
    resizeHandle = handle
    dragStartX = e.clientX
    dragStartY = e.clientY
    cropStartX = cropX.value
    cropStartY = cropY.value
    cropStartW = cropW.value
    cropStartH = cropH.value
  }

  function onCornerRadiusMouseDown(e: MouseEvent, corner: 'tl' | 'tr' | 'bl' | 'br') {
    e.preventDefault()
    e.stopPropagation()
    isAdjustingCorner = true
    activeCorner = corner
    dragStartX = e.clientX
    dragStartY = e.clientY
    const safe = (v: number) => (Number.isFinite(v) ? v : 0)
    switch (corner) {
      case 'tl': cropStartW = safe(cornerRadiusTL.value); break
      case 'tr': cropStartW = safe(cornerRadiusTR.value); break
      case 'bl': cropStartW = safe(cornerRadiusBL.value); break
      case 'br': cropStartW = safe(cornerRadiusBR.value); break
    }
  }

  function onMouseMove(e: MouseEvent) {
    if (cropTool.value === 'pen') {
      return
    }
    
    const img = previewImgRef.value
    if (!img) return
    
    const scale = imageOffset.value.scale
    const dx = (e.clientX - dragStartX) / scale
    const dy = (e.clientY - dragStartY) / scale

    if (isAdjustingCorner) {
      // 沿该角的对角线方向：向内拖增大圆角（tl↘ / tr↙ / bl↗ / br↖）
      const inwardX = (activeCorner === 'tr' || activeCorner === 'br') ? -dx : dx
      const inwardY = (activeCorner === 'bl' || activeCorner === 'br') ? -dy : dy
      const delta = (inwardX + inwardY) / 2
      // 与输入框的 max 保持一致：整图短边的一半
      const maxR = Math.min(imageWidth.value, imageHeight.value) / 2
      const newR = Math.max(0, Math.min(maxR, cropStartW + delta))
      switch (activeCorner) {
        case 'tl': cornerRadiusTL.value = newR; break
        case 'tr': cornerRadiusTR.value = newR; break
        case 'bl': cornerRadiusBL.value = newR; break
        case 'br': cornerRadiusBR.value = newR; break
      }
      return
    }
    
    if (isDragging) {
      let newX = cropStartX + dx
      let newY = cropStartY + dy
      newX = Math.max(0, Math.min(newX, img.naturalWidth - cropW.value))
      newY = Math.max(0, Math.min(newY, img.naturalHeight - cropH.value))
      cropX.value = newX
      cropY.value = newY
    }
    
    if (isResizing) {
      const ratio = getSelectedRatioValue()
      let newX = cropStartX
      let newY = cropStartY
      let newW = cropStartW
      let newH = cropStartH
      const minSize = 20
      
      if (resizeHandle.includes('e')) {
        newW = Math.max(minSize, cropStartW + dx)
      }
      if (resizeHandle.includes('w')) {
        const proposedW = cropStartW - dx
        if (proposedW >= minSize) {
          newW = proposedW
          newX = cropStartX + cropStartW - newW
        }
      }
      if (resizeHandle.includes('s')) {
        newH = Math.max(minSize, cropStartH + dy)
      }
      if (resizeHandle.includes('n')) {
        const proposedH = cropStartH - dy
        if (proposedH >= minSize) {
          newH = proposedH
          newY = cropStartY + cropStartH - newH
        }
      }
      
      if (ratio !== null && !resizeHandle.includes('n') && !resizeHandle.includes('s')) {
        newH = newW / ratio
        newY = cropStartY + cropStartH - newH
      }
      if (ratio !== null && !resizeHandle.includes('e') && !resizeHandle.includes('w')) {
        newW = newH * ratio
        newX = cropStartX + cropStartW - newW
      }
      
      newX = Math.max(0, Math.min(newX, img.naturalWidth - newW))
      newY = Math.max(0, Math.min(newY, img.naturalHeight - newH))
      newW = Math.min(newW, img.naturalWidth - newX)
      newH = Math.min(newH, img.naturalHeight - newY)
      
      cropX.value = newX
      cropY.value = newY
      cropW.value = newW
      cropH.value = newH
    }
  }
  
  function onMouseUp() {
    if (cropTool.value === 'pen') {
      return
    }
    isDragging = false
    isResizing = false
    isAdjustingCorner = false
    resizeHandle = ''
  }
   
  function onSvgClick(e: MouseEvent) {
    if (cropTool.value !== 'pen') return
    if (isDraggingPoint || isDraggingPath) return
    if (hasDragged) return
    
    const target = e.target as SVGElement
    
    if (target.tagName === 'circle' || target.tagName === 'line') {
      return
    }
    
    const coords = getImageCoords(e)
    if (!coords) return
    
    if (pathPoints.value.length > 2 && 
        Math.abs(coords.x - pathPoints.value[0].x) < 15 / (imageScale.value / 100) &&
        Math.abs(coords.y - pathPoints.value[0].y) < 15 / (imageScale.value / 100)) {
      selectedPointIndex.value = -1
      return
    }
    
    const clickRadius = 15 / (imageScale.value / 100)
    
    for (let i = 0; i < pathPoints.value.length - 1; i++) {
      const p1 = pathPoints.value[i]
      const p2 = pathPoints.value[i + 1]
      const dist = pointToSegmentDistance(coords.x, coords.y, p1.x, p1.y, p2.x, p2.y)
      if (dist < clickRadius) {
        const newPoint = { 
          x: coords.x, 
          y: coords.y,
          handleIn: { x: p1.x - coords.x, y: p1.y - coords.y },
          handleOut: { x: p2.x - coords.x, y: p2.y - coords.y }
        }
        pathPoints.value.splice(i + 1, 0, newPoint)
        selectedPointIndex.value = i + 1
        return
      }
    }
    
    const lastPoint = pathPoints.value[pathPoints.value.length - 1]
    const defaultHandleLength = 30
    let handleOut = { x: defaultHandleLength, y: 0 }
    if (lastPoint) {
      const dx = coords.x - lastPoint.x
      const dy = coords.y - lastPoint.y
      const len = Math.sqrt(dx * dx + dy * dy) || 1
      handleOut = { x: (dx / len) * defaultHandleLength, y: (dy / len) * defaultHandleLength }
    }
    
    pathPoints.value.push({ 
      x: coords.x, 
      y: coords.y,
      handleOut
    })
  }
  
  function pointToSegmentDistance(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
    const dx = x2 - x1
    const dy = y2 - y1
    const lengthSq = dx * dx + dy * dy
    
    if (lengthSq === 0) {
      return Math.sqrt((px - x1) ** 2 + (py - y1) ** 2)
    }
    
    let t = ((px - x1) * dx + (py - y1) * dy) / lengthSq
    t = Math.max(0, Math.min(1, t))
    
    const nearestX = x1 + t * dx
    const nearestY = y1 + t * dy
    
    return Math.sqrt((px - nearestX) ** 2 + (py - nearestY) ** 2)
  }
  
  function onSvgMouseDown(e: MouseEvent) {
    if (cropTool.value !== 'pen') return
    hasDragged = false
    
    const target = e.target as SVGElement
    if (target.tagName === 'circle' || target.tagName === 'line' || target.tagName === 'path') return
    
    const coords = getImageCoords(e)
    if (!coords) return
    
    if (pathPoints.value.length >= 3 && isPointInPath(coords.x, coords.y, pathPoints.value, imageWidth.value, imageHeight.value)) {
      e.preventDefault()
      isDraggingPath = true
      selectedPointIndex.value = -1
      dragStartX = e.clientX
      dragStartY = e.clientY
    }
  }
  
  function onPathMouseDown(e: MouseEvent) {
    if (cropTool.value !== 'pen') return
    hasDragged = false
    if (pathPoints.value.length < 3) return
    
    const coords = getImageCoords(e)
    if (!coords) return
    
    if (isPointInPath(coords.x, coords.y, pathPoints.value, imageWidth.value, imageHeight.value)) {
      e.preventDefault()
      e.stopPropagation()
      isDraggingPath = true
      selectedPointIndex.value = -1
      dragStartX = e.clientX
      dragStartY = e.clientY
    }
  }
  
  function onPointMouseDown(e: MouseEvent, index: number) {
    if (cropTool.value !== 'pen') return
    hasDragged = false
    e.stopPropagation()
    e.preventDefault()
    selectedPointIndex.value = index
    isDraggingPoint = true
    const point = pathPoints.value[index]
    dragStartX = e.clientX
    dragStartY = e.clientY
    cropStartX = point.x
    cropStartY = point.y
  }
  
  function onHandleMouseDown(e: MouseEvent, pointIndex: number, type: 'in' | 'out') {
    if (cropTool.value !== 'pen') return
    hasDragged = false
    e.stopPropagation()
    e.preventDefault()
    selectedPointIndex.value = pointIndex
    isDraggingHandle = true
    dragHandleType = type
    dragStartX = e.clientX
    dragStartY = e.clientY
  }
  
  function rotatePoint(point: PathPoint, centerX: number, centerY: number, angleDeg: number): PathPoint {
    const angleRad = (angleDeg * Math.PI) / 180
    const cos = Math.cos(angleRad)
    const sin = Math.sin(angleRad)
    const dx = point.x - centerX
    const dy = point.y - centerY
    const newX = centerX + dx * cos - dy * sin
    const newY = centerY + dx * sin + dy * cos
    
    let newHandleIn: typeof point.handleIn = undefined
    let newHandleOut: typeof point.handleOut = undefined
    
    if (point.handleIn) {
      const hdx = point.handleIn.x
      const hdy = point.handleIn.y
      newHandleIn = {
        x: hdx * cos - hdy * sin,
        y: hdx * sin + hdy * cos
      }
    }
    if (point.handleOut) {
      const hdx = point.handleOut.x
      const hdy = point.handleOut.y
      newHandleOut = {
        x: hdx * cos - hdy * sin,
        y: hdx * sin + hdy * cos
      }
    }
    
    return { x: newX, y: newY, handleIn: newHandleIn, handleOut: newHandleOut }
  }
  
  function onRotateMouseDown(e: MouseEvent) {
    if (cropTool.value !== 'pen' || pathPoints.value.length < 3) return
    hasDragged = false
    e.stopPropagation()
    e.preventDefault()
    selectedPointIndex.value = -1
    isRotating = true
    const center = pathCenter.value
    const scale = imageScale.value / 100
    const svgOffsetX = e.offsetX / scale
    const svgOffsetY = e.offsetY / scale
    rotateStartAngle = Math.atan2(svgOffsetY - center.y, svgOffsetX - center.x) * 180 / Math.PI
    rotateStartRotation = pathRotation.value
    dragStartX = e.clientX
    dragStartY = e.clientY
  }
  
  function onPenMouseMove(e: MouseEvent) {
    if (cropTool.value !== 'pen') return
    
    if (isDraggingPath) {
      const scale = imageScale.value / 100
      const dx = (e.clientX - dragStartX) / scale
      const dy = (e.clientY - dragStartY) / scale
      
      if (dx !== 0 || dy !== 0) {
        hasDragged = true
      }
      
      let movedX = dx
      let movedY = dy
      
      for (let i = 0; i < pathPoints.value.length; i++) {
        const point = pathPoints.value[i]
        let newX = point.x + dx
        let newY = point.y + dy
        
        if (newX < 0) {
          newX = 0
          movedX = Math.min(movedX, 0 - point.x)
        } else if (newX > imageWidth.value) {
          newX = imageWidth.value
          movedX = Math.min(movedX, imageWidth.value - point.x)
        }
        
        if (newY < 0) {
          newY = 0
          movedY = Math.min(movedY, 0 - point.y)
        } else if (newY > imageHeight.value) {
          newY = imageHeight.value
          movedY = Math.min(movedY, imageHeight.value - point.y)
        }
        
        point.x = newX
        point.y = newY
      }
      
      dragStartX = e.clientX + (movedX - dx) * scale
      dragStartY = e.clientY + (movedY - dy) * scale
      pathPoints.value = [...pathPoints.value]
      return
    }
    
    if (isDraggingPoint && selectedPointIndex.value >= 0) {
      const scale = imageScale.value / 100
      const dx = (e.clientX - dragStartX) / scale
      const dy = (e.clientY - dragStartY) / scale
      
      if (dx !== 0 || dy !== 0) {
        hasDragged = true
      }
      
      const point = pathPoints.value[selectedPointIndex.value]
      let newX = cropStartX + dx
      let newY = cropStartY + dy
      let movedX = dx
      let movedY = dy
      
      if (newX < 0) {
        newX = 0
        movedX = 0 - cropStartX
      } else if (newX > imageWidth.value) {
        newX = imageWidth.value
        movedX = imageWidth.value - cropStartX
      }
      
      if (newY < 0) {
        newY = 0
        movedY = 0 - cropStartY
      } else if (newY > imageHeight.value) {
        newY = imageHeight.value
        movedY = imageHeight.value - cropStartY
      }
      
      point.x = newX
      point.y = newY
      pathPoints.value[selectedPointIndex.value] = { ...point }
      
      dragStartX = e.clientX + (movedX - dx) * scale
      dragStartY = e.clientY + (movedY - dy) * scale
    }
    
    if (isDraggingHandle && selectedPointIndex.value >= 0) {
      const coords = getImageCoords(e)
      if (!coords) return
      const point = pathPoints.value[selectedPointIndex.value]
      if (dragHandleType === 'in') {
        point.handleIn = { x: coords.x - point.x, y: coords.y - point.y }
      } else {
        point.handleOut = { x: coords.x - point.x, y: coords.y - point.y }
      }
      pathPoints.value[selectedPointIndex.value] = { ...point }
    }
    
    if (isRotating) {
      const center = pathCenter.value
      const scale = imageScale.value / 100
      const svgOffsetX = e.offsetX / scale
      const svgOffsetY = e.offsetY / scale
      const currentAngle = Math.atan2(svgOffsetY - center.y, svgOffsetX - center.x) * 180 / Math.PI
      const deltaAngle = currentAngle - rotateStartAngle
      if (deltaAngle !== 0) {
        hasDragged = true
      }
      const newRotation = rotateStartRotation + deltaAngle
      
      const rotatedPoints = pathPoints.value.map(point => 
        rotatePoint(point, center.x, center.y, deltaAngle)
      )
      
      pathRotation.value = newRotation
      pathPoints.value = rotatedPoints
    }
  }
  
  function onPenMouseUp() {
    isDraggingPoint = false
    isDraggingHandle = false
    isDraggingPath = false
    isRotating = false
    dragHandleType = ''
  }
  
  function deleteSelectedPoint() {
    if (selectedPointIndex.value >= 0) {
      pathPoints.value.splice(selectedPointIndex.value, 1)
      selectedPointIndex.value = -1
    }
  }
  
  function clearPath() {
    pathPoints.value = []
    selectedPointIndex.value = -1
    pathScale.value = 1
  }
  
  function scalePath(scaleFactor: number) {
    if (scaleFactor === 1) {
      pathScale.value = 1
      const bounds = getPathBounds(pathPoints.value)
      const centerX = (bounds.minX + bounds.maxX) / 2
      const centerY = (bounds.minY + bounds.maxY) / 2
      const cropCenterX = cropX.value + cropW.value / 2
      const cropCenterY = cropY.value + cropH.value / 2
      const dx = cropCenterX - centerX
      const dy = cropCenterY - centerY
      pathPoints.value = pathPoints.value.map(p => ({
        ...p,
        x: p.x + dx,
        y: p.y + dy
      }))
      return
    }
    
    pathScale.value *= scaleFactor
    
    const bounds = getPathBounds(pathPoints.value)
    const centerX = (bounds.minX + bounds.maxX) / 2
    const centerY = (bounds.minY + bounds.maxY) / 2
    
    pathPoints.value = pathPoints.value.map(p => {
      const dx = p.x - centerX
      const dy = p.y - centerY
      const newX = centerX + dx * scaleFactor
      const newY = centerY + dy * scaleFactor
      const result: PathPoint = { x: newX, y: newY }
      if (p.handleIn) {
        result.handleIn = {
          x: p.handleIn.x * scaleFactor,
          y: p.handleIn.y * scaleFactor
        }
      }
      if (p.handleOut) {
        result.handleOut = {
          x: p.handleOut.x * scaleFactor,
          y: p.handleOut.y * scaleFactor
        }
      }
      return result
    })
  }
  
  /**
   * 计算让整张图完整落入裁剪窗口的缩放比例。
   * 窗口为 500×400，预留少量内边距；小图不放大（上限 100%），避免失真。
   */
  function fitScaleToViewport() {
    const imgW = imageWidth.value
    const imgH = imageHeight.value
    if (!imgW || !imgH) return
    const padding = 16
    const availableW = EDITOR_VIEWPORT.width - padding * 2
    const availableH = EDITOR_VIEWPORT.height - padding * 2
    const ratio = Math.min(availableW / imgW, availableH / imgH, 1)
    imageScale.value = Math.max(1, Math.floor(ratio * 100))
  }

  function downloadSvgPath() {
    if (pathPoints.value.length < 3) {
      alert('请先绘制路径')
      return
    }
    const d = exportSvgPath(pathPoints.value)
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${imageWidth.value} ${imageHeight.value}"><path d="${d}"/></svg>`
    const blob = new Blob([svg], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'crop-path.svg'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }
  
  function copySvgPath() {
    if (pathPoints.value.length < 3) {
      alert('请先绘制路径')
      return
    }
    const d = exportSvgPath(pathPoints.value)
    navigator.clipboard.writeText(d).then(() => {
      alert('SVG Path 已复制到剪贴板')
    }).catch(() => {
      alert('复制失败')
    })
  }
  
  function importSvgPath(pathStr: string, viewBoxScale: number = 1, offsetX: number = 0, offsetY: number = 0) {
    if (!pathStr.trim()) {
      alert('请输入 SVG Path 字符串')
      return
    }
    
    try {
      const parsed = parseSvgPath(pathStr)
      if (parsed.length < 3) {
        alert('路径点数少于 3 个，无法形成有效形状')
        return
      }
      
      const scaledPoints = parsed.map(p => {
        let point: PathPoint = {
          x: p.x * viewBoxScale + offsetX,
          y: p.y * viewBoxScale + offsetY
        }
        if (p.handleIn) {
          point.handleIn = {
            x: p.handleIn.x * viewBoxScale,
            y: p.handleIn.y * viewBoxScale
          }
        }
        if (p.handleOut) {
          point.handleOut = {
            x: p.handleOut.x * viewBoxScale,
            y: p.handleOut.y * viewBoxScale
          }
        }
        return point
      })
      
      const fitted = fitPathToBounds(scaledPoints, cropX.value, cropY.value, cropW.value, cropH.value)
      pathPoints.value = fitted
      selectedPointIndex.value = -1
      pathScale.value = 1
    } catch (e) {
      alert('SVG Path 解析失败：' + (e as Error).message)
    }
  }
  
  function onSvgFileChange(e: Event) {
    const target = e.target as HTMLInputElement
    if (target.files && target.files.length > 0) {
      const file = target.files[0]
      const reader = new FileReader()
      reader.onload = (event) => {
        const content = event.target?.result as string
        const result = parseSvgFile(content, imageWidth.value, imageHeight.value)
        if (result) {
          importSvgPath(result.pathStr, result.viewBoxScale, result.offsetX, result.offsetY)
        } else {
          alert('未找到有效的 SVG path')
        }
        target.value = ''
      }
      reader.readAsText(file)
    }
  }
  
  function importFromInput() {
    if (svgPathInput.value) {
      importSvgPath(svgPathInput.value.value, 1, 0, 0)
    }
  }
  
  function createCroppedImage(): HTMLCanvasElement | null {
    const img = previewImgRef.value
    if (!img) return null
    
    const canvas = document.createElement('canvas')
    canvas.width = cropW.value
    canvas.height = cropH.value
    const ctx = canvas.getContext('2d')!
    
    ctx.drawImage(
      img,
      cropX.value, cropY.value, cropW.value, cropH.value,
      0, 0, cropW.value, cropH.value
    )
    
    const hasCornerRadius = cornerRadiusTL.value > 0 || cornerRadiusTR.value > 0 || cornerRadiusBR.value > 0 || cornerRadiusBL.value > 0
    
    if (hasCornerRadius) {
      const tempCanvas = document.createElement('canvas')
      tempCanvas.width = cropW.value
      tempCanvas.height = cropH.value
      const tempCtx = tempCanvas.getContext('2d')!
      
      tempCtx.drawImage(canvas, 0, 0)
      
      const r1 = Math.min(cornerRadiusTL.value, cropW.value / 2, cropH.value / 2)
      const r2 = Math.min(cornerRadiusTR.value, cropW.value / 2, cropH.value / 2)
      const r3 = Math.min(cornerRadiusBR.value, cropW.value / 2, cropH.value / 2)
      const r4 = Math.min(cornerRadiusBL.value, cropW.value / 2, cropH.value / 2)
      
      ctx.clearRect(0, 0, cropW.value, cropH.value)
      
      ctx.beginPath()
      ctx.moveTo(r1, 0)
      ctx.lineTo(cropW.value - r2, 0)
      ctx.arcTo(cropW.value, 0, cropW.value, r2, r2)
      ctx.lineTo(cropW.value, cropH.value - r3)
      ctx.arcTo(cropW.value, cropH.value, cropW.value - r3, cropH.value, r3)
      ctx.lineTo(r4, cropH.value)
      ctx.arcTo(0, cropH.value, 0, cropH.value - r4, r4)
      ctx.lineTo(0, r1)
      ctx.arcTo(0, 0, r1, 0, r1)
      ctx.closePath()
      
      ctx.clip()
      ctx.drawImage(tempCanvas, 0, 0)
    }
    
    return canvas
  }
  
  function createCroppedImageWithPen(
    _cornerTL: number,
    _cornerTR: number,
    _cornerBR: number,
    _cornerBL: number
  ): HTMLCanvasElement | null {
    const img = previewImgRef.value
    if (!img) return null
    
    if (cropTool.value === 'pen' && pathPoints.value.length >= 3) {
      const bounds = getPathBounds(pathPoints.value)
      const tempCropX = Math.floor(bounds.minX)
      const tempCropY = Math.floor(bounds.minY)
      const tempCropW = Math.ceil(bounds.maxX - bounds.minX)
      const tempCropH = Math.ceil(bounds.maxY - bounds.minY)
      
      const canvas = document.createElement('canvas')
      canvas.width = tempCropW
      canvas.height = tempCropH
      const ctx = canvas.getContext('2d')!
      
      ctx.clearRect(0, 0, tempCropW, tempCropH)
      
      const tempCanvas = document.createElement('canvas')
      tempCanvas.width = imageWidth.value
      tempCanvas.height = imageHeight.value
      const tempCtx = tempCanvas.getContext('2d')!
      tempCtx.drawImage(img, 0, 0)
      
      ctx.save()
      ctx.translate(-tempCropX, -tempCropY)
      drawPath(ctx, pathPoints.value, 1)
      ctx.clip()
      ctx.drawImage(tempCanvas, 0, 0)
      ctx.restore()
      
      return canvas
    }
    
    return createCroppedImage()
  }
  
  function handleMouseMove(e: MouseEvent) {
    if (cropTool.value === 'pen') {
      onPenMouseMove(e)
    } else {
      onMouseMove(e)
    }
  }
  
  function handleMouseUp() {
    if (cropTool.value === 'pen') {
      onPenMouseUp()
    } else {
      onMouseUp()
    }
  }
  
  onMounted(() => {
    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('mouseup', handleMouseUp)
  })
  
  onUnmounted(() => {
    window.removeEventListener('mousemove', handleMouseMove)
    window.removeEventListener('mouseup', handleMouseUp)
  })
  
  return {
    cropX,
    cropY,
    cropW,
    cropH,
    selectedRatio,
    customWidth,
    customHeight,
    cornerRadiusTL,
    cornerRadiusTR,
    cornerRadiusBR,
    cornerRadiusBL,
    imageScale,
    cropTool,
    pathPoints,
    selectedPointIndex,
    previewImgRef,
    svgPathInput,
    pathRotation,
    pathCenter,
    
    cropSizeText,
    cropBoxStyle,
    cornerHandleStyle,
    overlayContainerStyle,
    scaledImageStyle,
    penPathD,
    thumbnailStyle,
    
    initCropArea,
    getSelectedRatioValue,
    onRatioClick,
    onCropMouseDown,
    onResizeMouseDown,
    onCornerRadiusMouseDown,
    onSvgClick,
    onSvgMouseDown,
    onPathMouseDown,
    onPointMouseDown,
    onHandleMouseDown,
    onRotateMouseDown,
    deleteSelectedPoint,
    clearPath,
    scalePath,
    fitScaleToViewport,
    pathScale,
    downloadSvgPath,
    copySvgPath,
    onSvgFileChange,
    importFromInput,
    createCroppedImage,
    createCroppedImageWithPen,
    getImageCoords
  }
}
