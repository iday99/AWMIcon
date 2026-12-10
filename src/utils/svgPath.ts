import type { PathPoint } from '../types'

export function parseSvgPath(pathStr: string): PathPoint[] {
  const points: PathPoint[] = []
  const commands = pathStr.match(/[MLCQZmlcqz][^MLCQZmlcqz]*/g) || []
  
  let currentX = 0
  let currentY = 0
  let startX = 0
  let startY = 0
  let lastControlX = 0
  let lastControlY = 0
  let hasPrevCurve = false
  
  for (const cmd of commands) {
    const type = cmd[0]
    const args = cmd.slice(1).trim().split(/[\s,]+/).map(Number).filter(n => !isNaN(n))
    
    switch (type) {
      case 'M':
        currentX = args[0]
        currentY = args[1]
        startX = currentX
        startY = currentY
        points.push({ x: currentX, y: currentY })
        hasPrevCurve = false
        break
      case 'm':
        currentX += args[0]
        currentY += args[1]
        startX = currentX
        startY = currentY
        points.push({ x: currentX, y: currentY })
        hasPrevCurve = false
        break
      case 'L':
        currentX = args[0]
        currentY = args[1]
        points.push({ x: currentX, y: currentY })
        hasPrevCurve = false
        break
      case 'l':
        currentX += args[0]
        currentY += args[1]
        points.push({ x: currentX, y: currentY })
        hasPrevCurve = false
        break
      case 'H':
        currentX = args[0]
        points.push({ x: currentX, y: currentY })
        hasPrevCurve = false
        break
      case 'h':
        currentX += args[0]
        points.push({ x: currentX, y: currentY })
        hasPrevCurve = false
        break
      case 'V':
        currentY = args[0]
        points.push({ x: currentX, y: currentY })
        hasPrevCurve = false
        break
      case 'v':
        currentY += args[0]
        points.push({ x: currentX, y: currentY })
        hasPrevCurve = false
        break
      case 'C':
        {
          const cp1x = args[0], cp1y = args[1]
          const cp2x = args[2], cp2y = args[3]
          const endX = args[4], endY = args[5]
          if (points.length > 0) {
            points[points.length - 1].handleOut = { x: cp1x - points[points.length - 1].x, y: cp1y - points[points.length - 1].y }
          }
          points.push({ x: endX, y: endY, handleIn: { x: cp2x - endX, y: cp2y - endY } })
          lastControlX = cp2x
          lastControlY = cp2y
          currentX = endX
          currentY = endY
          hasPrevCurve = true
        }
        break
      case 'c':
        {
          const cp1x = currentX + args[0], cp1y = currentY + args[1]
          const cp2x = currentX + args[2], cp2y = currentY + args[3]
          const endX = currentX + args[4], endY = currentY + args[5]
          if (points.length > 0) {
            points[points.length - 1].handleOut = { x: cp1x - points[points.length - 1].x, y: cp1y - points[points.length - 1].y }
          }
          points.push({ x: endX, y: endY, handleIn: { x: cp2x - endX, y: cp2y - endY } })
          lastControlX = cp2x
          lastControlY = cp2y
          currentX = endX
          currentY = endY
          hasPrevCurve = true
        }
        break
      case 'Q':
        {
          const cpx = args[0], cpy = args[1]
          const endX = args[2], endY = args[3]
          const cp1x = currentX + 2/3 * (cpx - currentX)
          const cp1y = currentY + 2/3 * (cpy - currentY)
          const cp2x = endX + 2/3 * (cpx - endX)
          const cp2y = endY + 2/3 * (cpy - endY)
          if (points.length > 0) {
            points[points.length - 1].handleOut = { x: cp1x - points[points.length - 1].x, y: cp1y - points[points.length - 1].y }
          }
          points.push({ x: endX, y: endY, handleIn: { x: cp2x - endX, y: cp2y - endY } })
          lastControlX = cpx
          lastControlY = cpy
          currentX = endX
          currentY = endY
          hasPrevCurve = true
        }
        break
      case 'q':
        {
          const cpx = currentX + args[0], cpy = currentY + args[1]
          const endX = currentX + args[2], endY = currentY + args[3]
          const cp1x = currentX + 2/3 * (cpx - currentX)
          const cp1y = currentY + 2/3 * (cpy - currentY)
          const cp2x = endX + 2/3 * (cpx - endX)
          const cp2y = endY + 2/3 * (cpy - endY)
          if (points.length > 0) {
            points[points.length - 1].handleOut = { x: cp1x - points[points.length - 1].x, y: cp1y - points[points.length - 1].y }
          }
          points.push({ x: endX, y: endY, handleIn: { x: cp2x - endX, y: cp2y - endY } })
          lastControlX = cpx
          lastControlY = cpy
          currentX = endX
          currentY = endY
          hasPrevCurve = true
        }
        break
      case 'S':
        {
          let cp1x, cp1y
          if (hasPrevCurve) {
            cp1x = 2 * currentX - lastControlX
            cp1y = 2 * currentY - lastControlY
          } else {
            cp1x = currentX
            cp1y = currentY
          }
          const cp2x = args[0], cp2y = args[1]
          const endX = args[2], endY = args[3]
          if (points.length > 0) {
            points[points.length - 1].handleOut = { x: cp1x - points[points.length - 1].x, y: cp1y - points[points.length - 1].y }
          }
          points.push({ x: endX, y: endY, handleIn: { x: cp2x - endX, y: cp2y - endY } })
          lastControlX = cp2x
          lastControlY = cp2y
          currentX = endX
          currentY = endY
          hasPrevCurve = true
        }
        break
      case 's':
        {
          let cp1x, cp1y
          if (hasPrevCurve) {
            cp1x = 2 * currentX - lastControlX
            cp1y = 2 * currentY - lastControlY
          } else {
            cp1x = currentX
            cp1y = currentY
          }
          const cp2x = currentX + args[0], cp2y = currentY + args[1]
          const endX = currentX + args[2], endY = currentY + args[3]
          if (points.length > 0) {
            points[points.length - 1].handleOut = { x: cp1x - points[points.length - 1].x, y: cp1y - points[points.length - 1].y }
          }
          points.push({ x: endX, y: endY, handleIn: { x: cp2x - endX, y: cp2y - endY } })
          lastControlX = cp2x
          lastControlY = cp2y
          currentX = endX
          currentY = endY
          hasPrevCurve = true
        }
        break
      case 'Z':
      case 'z':
        if (points.length > 0 && (currentX !== startX || currentY !== startY)) {
          points.push({ x: startX, y: startY })
        }
        hasPrevCurve = false
        break
    }
  }
  
  return points
}

export function getPathBounds(points: PathPoint[]) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const p of points) {
    minX = Math.min(minX, p.x)
    minY = Math.min(minY, p.y)
    maxX = Math.max(maxX, p.x)
    maxY = Math.max(maxY, p.y)
    if (p.handleIn) {
      const hx = p.x + p.handleIn.x
      const hy = p.y + p.handleIn.y
      minX = Math.min(minX, hx)
      minY = Math.min(minY, hy)
      maxX = Math.max(maxX, hx)
      maxY = Math.max(maxY, hy)
    }
    if (p.handleOut) {
      const hx = p.x + p.handleOut.x
      const hy = p.y + p.handleOut.y
      minX = Math.min(minX, hx)
      minY = Math.min(minY, hy)
      maxX = Math.max(maxX, hx)
      maxY = Math.max(maxY, hy)
    }
  }
  return { minX, minY, maxX, maxY }
}

export function drawPath(ctx: CanvasRenderingContext2D, points: PathPoint[], scale: number) {
  if (points.length < 3) return
  
  ctx.beginPath()
  ctx.moveTo(points[0].x * scale, points[0].y * scale)
  
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1]
    const curr = points[i]
    
    if (prev.handleOut || curr.handleIn) {
      const cp1x = (prev.x + (prev.handleOut?.x || 0)) * scale
      const cp1y = (prev.y + (prev.handleOut?.y || 0)) * scale
      const cp2x = (curr.x + (curr.handleIn?.x || 0)) * scale
      const cp2y = (curr.y + (curr.handleIn?.y || 0)) * scale
      ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, curr.x * scale, curr.y * scale)
    } else {
      ctx.lineTo(curr.x * scale, curr.y * scale)
    }
  }
  
  if (points[0].handleIn || points[points.length - 1].handleOut) {
    const last = points[points.length - 1]
    const first = points[0]
    const cp1x = (last.x + (last.handleOut?.x || 0)) * scale
    const cp1y = (last.y + (last.handleOut?.y || 0)) * scale
    const cp2x = (first.x + (first.handleIn?.x || 0)) * scale
    const cp2y = (first.y + (first.handleIn?.y || 0)) * scale
    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, first.x * scale, first.y * scale)
  } else {
    ctx.closePath()
  }
}

export function isPointInPath(x: number, y: number, points: PathPoint[], imageWidth: number, imageHeight: number): boolean {
  if (points.length < 3) return false
  
  const canvas = document.createElement('canvas')
  canvas.width = imageWidth
  canvas.height = imageHeight
  const ctx = canvas.getContext('2d')!
  
  ctx.beginPath()
  const pts = points
  ctx.moveTo(pts[0].x, pts[0].y)
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y)
  }
  ctx.closePath()
  
  return ctx.isPointInPath(x, y)
}

export function exportSvgPath(points: PathPoint[]): string {
  if (points.length < 3) return ''
  const pts = points
  let d = `M ${pts[0].x} ${pts[0].y}`
  
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1]
    const curr = pts[i]
    
    if (prev.handleOut || curr.handleIn) {
      const cp1x = prev.x + (prev.handleOut?.x || 0)
      const cp1y = prev.y + (prev.handleOut?.y || 0)
      const cp2x = curr.x + (curr.handleIn?.x || 0)
      const cp2y = curr.y + (curr.handleIn?.y || 0)
      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${curr.x} ${curr.y}`
    } else {
      d += ` L ${curr.x} ${curr.y}`
    }
  }
  
  if (pts[0].handleIn || pts[pts.length - 1].handleOut) {
    const last = pts[pts.length - 1]
    const first = pts[0]
    const cp1x = last.x + (last.handleOut?.x || 0)
    const cp1y = last.y + (last.handleOut?.y || 0)
    const cp2x = first.x + (first.handleIn?.x || 0)
    const cp2y = first.y + (first.handleIn?.y || 0)
    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${first.x} ${first.y}`
  }
  
  d += ' Z'
  return d
}

export function generateSvgContent(points: PathPoint[], width: number, height: number): string {
  const d = exportSvgPath(points)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><path d="${d}"/></svg>`
}

function parseTransform(transformStr: string): { translateX: number; translateY: number; rotate: number } {
  let translateX = 0
  let translateY = 0
  let rotate = 0
  
  const translateMatch = transformStr.match(/translate\(([^)]+)\)/)
  if (translateMatch) {
    const parts = translateMatch[1].split(/[\s,]+/).map(Number)
    translateX = parts[0] || 0
    translateY = parts[1] || 0
  }
  
  const rotateMatch = transformStr.match(/rotate\(([^)]+)\)/)
  if (rotateMatch) {
    rotate = parseFloat(rotateMatch[1]) || 0
  }
  
  return { translateX, translateY, rotate }
}

function applyTransform(point: { x: number; y: number }, translateX: number, translateY: number, rotate: number, centerX: number = 0, centerY: number = 0): { x: number; y: number } {
  let { x, y } = point
  
  if (rotate !== 0) {
    const rad = (rotate * Math.PI) / 180
    const cos = Math.cos(rad)
    const sin = Math.sin(rad)
    const dx = x - centerX
    const dy = y - centerY
    x = centerX + dx * cos - dy * sin
    y = centerY + dx * sin + dy * cos
  }
  
  x += translateX
  y += translateY
  
  return { x, y }
}

function getAllPaths(content: string): { id: string; d: string }[] {
  const paths: { id: string; d: string }[] = []
  
  const defsMatch = content.match(/<defs>([\s\S]*?)<\/defs>/)
  if (defsMatch) {
    const defsContent = defsMatch[1]
    const pathRegex = /<path\s+[^>]*id="([^"]+)"[^>]*d="([^"]+)"[^>]*\/?>/g
    let match
    while ((match = pathRegex.exec(defsContent)) !== null) {
      paths.push({ id: match[1], d: match[2] })
    }
    
    const pathRegex2 = /<path\s+[^>]*d="([^"]+)"[^>]*id="([^"]+)"[^>]*\/?>/g
    while ((match = pathRegex2.exec(defsContent)) !== null) {
      paths.push({ id: match[2], d: match[1] })
    }
  }
  
  return paths
}

function expandUseElements(content: string): string[] {
  const pathMap = new Map<string, string>()
  const paths = getAllPaths(content)
  for (const p of paths) {
    pathMap.set(p.id, p.d)
  }
  
  const results: string[] = []
  
  const svgMatch = content.match(/<svg[^>]*>([\s\S]*)<\/svg>/)
  if (!svgMatch) return results
  
  const svgContent = svgMatch[1]
  
  const svgTransform = parseTransform(content.match(/<svg[^>]*transform="([^"]+)"[^>]*>/)?.[1] || '')
  
  const useRegex = /<use\s+([^>]+)\/?>/g
  let match
  while ((match = useRegex.exec(svgContent)) !== null) {
    const useAttrs = match[1]
    
    const hrefMatch = useAttrs.match(/href="#([^"]+)"/) || useAttrs.match(/xlink:href="#([^"]+)"/)
    const transformMatch = useAttrs.match(/transform="([^"]+)"/)
    
    if (hrefMatch) {
      const refId = hrefMatch[1]
      const pathD = pathMap.get(refId)
      if (pathD) {
        const useTransform = parseTransform(transformMatch?.[1] || '')
        
        const combinedTranslateX = svgTransform.translateX + useTransform.translateX
        const combinedTranslateY = svgTransform.translateY + useTransform.translateY
        const combinedRotate = svgTransform.rotate + useTransform.rotate
        
        const centerX = svgTransform.translateX
        const centerY = svgTransform.translateY
        
        const transformedD = transformPathD(pathD, combinedTranslateX, combinedTranslateY, combinedRotate, centerX, centerY)
        results.push(transformedD)
      }
    }
  }
  
  const directPathRegex = /<path\s+([^>]*)\/?>/g
  while ((match = directPathRegex.exec(svgContent)) !== null) {
    const pathAttrs = match[1]
    if (pathAttrs.includes('d="') && !pathAttrs.includes('id="')) {
      const dMatch = pathAttrs.match(/d="([^"]+)"/)
      const transformMatch = pathAttrs.match(/transform="([^"]+)"/)
      if (dMatch) {
        const d = dMatch[1]
        const transform = parseTransform(transformMatch?.[1] || '')
        const transformedD = transformPathD(d, transform.translateX, transform.translateY, transform.rotate, 0, 0)
        results.push(transformedD)
      }
    }
  }
  
  return results
}

function transformPathD(d: string, translateX: number, translateY: number, rotate: number, centerX: number, centerY: number): string {
  const commands = d.match(/[MLCQZmlcqz][^MLCQZmlcqz]*/g) || []
  
  let currentX = 0
  let currentY = 0
  let result = ''
  
  for (const cmd of commands) {
    const type = cmd[0]
    const args = cmd.slice(1).trim().split(/[\s,]+/).map(Number).filter(n => !isNaN(n))
    
    let isRelative = type === type.toLowerCase()
    let absType = type.toUpperCase()
    
    switch (absType) {
      case 'M': {
        let x = args[0]
        let y = args[1]
        if (isRelative && currentX !== 0) {
          x += currentX
          y += currentY
        }
        const transformed = applyTransform({ x, y }, translateX, translateY, rotate, centerX, centerY)
        result += `M ${transformed.x} ${transformed.y} `
        currentX = transformed.x
        currentY = transformed.y
        break
      }
      case 'L': {
        let x = args[0]
        let y = args[1]
        if (isRelative && currentX !== 0) {
          x += currentX
          y += currentY
        }
        const transformed = applyTransform({ x, y }, translateX, translateY, rotate, centerX, centerY)
        result += `L ${transformed.x} ${transformed.y} `
        currentX = transformed.x
        currentY = transformed.y
        break
      }
      case 'C': {
        let x1 = args[0], y1 = args[1]
        let x2 = args[2], y2 = args[3]
        let x = args[4], y = args[5]
        if (isRelative && currentX !== 0) {
          x1 += currentX; y1 += currentY
          x2 += currentX; y2 += currentY
          x += currentX; y += currentY
        }
        const t1 = applyTransform({ x: x1, y: y1 }, translateX, translateY, rotate, centerX, centerY)
        const t2 = applyTransform({ x: x2, y: y2 }, translateX, translateY, rotate, centerX, centerY)
        const t3 = applyTransform({ x, y }, translateX, translateY, rotate, centerX, centerY)
        result += `C ${t1.x} ${t1.y} ${t2.x} ${t2.y} ${t3.x} ${t3.y} `
        currentX = t3.x
        currentY = t3.y
        break
      }
      case 'Q': {
        let x1 = args[0], y1 = args[1]
        let x = args[2], y = args[3]
        if (isRelative && currentX !== 0) {
          x1 += currentX; y1 += currentY
          x += currentX; y += currentY
        }
        const t1 = applyTransform({ x: x1, y: y1 }, translateX, translateY, rotate, centerX, centerY)
        const t2 = applyTransform({ x, y }, translateX, translateY, rotate, centerX, centerY)
        result += `Q ${t1.x} ${t1.y} ${t2.x} ${t2.y} `
        currentX = t2.x
        currentY = t2.y
        break
      }
      case 'Z': {
        result += 'Z '
        break
      }
      default:
        result += cmd + ' '
    }
  }
  
  return result.trim()
}

export function parseSvgFile(content: string, imageWidth: number, imageHeight: number): { pathStr: string; viewBoxScale: number; offsetX: number; offsetY: number } | null {
  const viewBoxMatch = content.match(/viewBox="([^"]+)"/)
  let viewBoxScale = 1
  let offsetX = 0
  let offsetY = 0
  
  if (viewBoxMatch) {
    const vbParts = viewBoxMatch[1].split(/[\s,]+/)
    if (vbParts.length >= 4) {
      const vbW = parseFloat(vbParts[2])
      const vbH = parseFloat(vbParts[3])
      
      if (vbW > 0 && vbH > 0) {
        viewBoxScale = Math.min(imageWidth / vbW, imageHeight / vbH)
      }
    }
  }
  
  const widthMatch = content.match(/width="([^"]+)"/)
  const heightMatch = content.match(/height="([^"]+)"/)
  let svgWidth = 0, svgHeight = 0
  if (widthMatch) svgWidth = parseFloat(widthMatch[1])
  if (heightMatch) svgHeight = parseFloat(heightMatch[1])
  
  if (svgWidth > 0 && svgHeight > 0 && viewBoxMatch) {
    const scale = Math.min(imageWidth / svgWidth, imageHeight / svgHeight)
    offsetX = (imageWidth - svgWidth * scale) / 2
    offsetY = (imageHeight - svgHeight * scale) / 2
  }
  
  const simplePathMatch = content.match(/<path\s+[^>]*d="([^"]+)"[^>]*\/>/)
  if (simplePathMatch && !content.includes('<use') && !content.includes('<defs')) {
    return {
      pathStr: simplePathMatch[1],
      viewBoxScale,
      offsetX,
      offsetY
    }
  }
  
  const expandedPaths = expandUseElements(content)
  if (expandedPaths.length > 0) {
    return {
      pathStr: expandedPaths.join(' '),
      viewBoxScale,
      offsetX,
      offsetY
    }
  }
  
  const pathMatch = content.match(/d="([^"]+)"/)
  if (pathMatch) {
    return {
      pathStr: pathMatch[1],
      viewBoxScale,
      offsetX,
      offsetY
    }
  }
  
  return null
}

export function fitPathToBounds(points: PathPoint[], cropX: number, cropY: number, cropW: number, cropH: number): PathPoint[] {
  const bounds = getPathBounds(points)
  const pathW = bounds.maxX - bounds.minX
  const pathH = bounds.maxY - bounds.minY
  
  if (pathW > cropW || pathH > cropH) {
    const scaleX = cropW / pathW
    const scaleY = cropH / pathH
    const scale = Math.min(scaleX, scaleY)
    const newOffsetX = bounds.minX * scale
    const newOffsetY = bounds.minY * scale
    const finalOffsetX = (cropW - pathW * scale) / 2 - newOffsetX
    const finalOffsetY = (cropH - pathH * scale) / 2 - newOffsetY
    
    return points.map(p => {
      const result: PathPoint = {
        x: p.x * scale + finalOffsetX,
        y: p.y * scale + finalOffsetY
      }
      if (p.handleIn) {
        result.handleIn = {
          x: p.handleIn.x * scale,
          y: p.handleIn.y * scale
        }
      }
      if (p.handleOut) {
        result.handleOut = {
          x: p.handleOut.x * scale,
          y: p.handleOut.y * scale
        }
      }
      return result
    })
  } else {
    const centerX = cropX + cropW / 2
    const centerY = cropY + cropH / 2
    const pathCenterX = (bounds.minX + bounds.maxX) / 2
    const pathCenterY = (bounds.minY + bounds.maxY) / 2
    const dx = centerX - pathCenterX
    const dy = centerY - pathCenterY
    
    return points.map(p => ({
      ...p,
      x: p.x + dx,
      y: p.y + dy
    }))
  }
}
