export function canvasToPng(canvas: HTMLCanvasElement): Uint8Array {
  const dataUrl = canvas.toDataURL('image/png')
  const base64 = dataUrl.split(',')[1]
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

export function createIco(croppedCanvas: HTMLCanvasElement, selectedSizes: number[]): Uint8Array {
  const images: { size: number; data: Uint8Array }[] = []

  const srcW = croppedCanvas.width
  const srcH = croppedCanvas.height

  // 按尺寸从大到小排列：多数看图工具/缩略图生成器只读取 ICO 的第一个目录项作为预览，
  // 把最大尺寸放在第一位，可避免"只显示最小图标"的现象（数据本身仍包含所有尺寸）。
  const orderedSizes = [...selectedSizes].sort((a, b) => b - a)

  for (const size of orderedSizes) {
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')!
    
    ctx.clearRect(0, 0, size, size)
    
    const scale = Math.min(size / srcW, size / srcH)
    const dstW = srcW * scale
    const dstH = srcH * scale
    const dx = (size - dstW) / 2
    const dy = (size - dstH) / 2
    
    ctx.drawImage(croppedCanvas, 0, 0, srcW, srcH, dx, dy, dstW, dstH)
    
    const pngData = canvasToPng(canvas)
    images.push({ size, data: pngData })
  }

  const headerSize = 6
  const dirEntrySize = 16
  const dirSize = headerSize + dirEntrySize * images.length
  
  let offset = dirSize
  const dirEntries: { width: number; height: number; offset: number; size: number }[] = []
  const imageDataArray: Uint8Array[] = []
  
  for (const img of images) {
    dirEntries.push({
      width: img.size === 256 ? 0 : img.size,
      height: img.size === 256 ? 0 : img.size,
      offset: offset,
      size: img.data.length
    })
    imageDataArray.push(img.data)
    offset += img.data.length
  }

  const totalSize = offset
  const ico = new Uint8Array(totalSize)
  const view = new DataView(ico.buffer)
  
  view.setUint16(0, 0, true)
  view.setUint16(2, 1, true)
  view.setUint16(4, images.length, true)
  
  let pos = headerSize
  for (let i = 0; i < dirEntries.length; i++) {
    const entry = dirEntries[i]
    ico[pos] = entry.width
    ico[pos + 1] = entry.height
    ico[pos + 2] = 0
    ico[pos + 3] = 0
    view.setUint16(pos + 4, 1, true)
    view.setUint16(pos + 6, 32, true)
    view.setUint32(pos + 8, entry.size, true)
    view.setUint32(pos + 12, entry.offset, true)
    pos += dirEntrySize
  }
  
  for (let i = 0; i < imageDataArray.length; i++) {
    ico.set(imageDataArray[i], dirEntries[i].offset)
  }
  
  return ico
}

export function downloadIco(data: Uint8Array, filename: string) {
  const blob = new Blob([data as BlobPart], { type: 'image/x-icon' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
