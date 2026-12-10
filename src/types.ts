export interface SizeOption {
  value: number
  label: string
  checked: boolean
}

export interface CropRatio {
  label: string
  value: string
  ratio: number | null
}

export interface PathPoint {
  x: number
  y: number
  handleIn?: { x: number, y: number }
  handleOut?: { x: number, y: number }
}

export const cropRatios: CropRatio[] = [
  { label: '1:1', value: '1:1', ratio: 1 },
  { label: '4:3', value: '4:3', ratio: 4 / 3 },
  { label: '16:9', value: '16:9', ratio: 16 / 9 },
  { label: '自定义', value: 'custom', ratio: null },
]

export const sizes: SizeOption[] = [
  { value: 16, label: '16 x 16', checked: false },
  { value: 32, label: '32 x 32', checked: true },
  { value: 48, label: '48 x 48', checked: true },
  { value: 64, label: '64 x 64', checked: false },
  { value: 128, label: '128 x 128', checked: false },
  { value: 256, label: '256 x 256', checked: true },
]

export type CropTool = 'rect' | 'pen'
