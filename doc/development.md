# PNG to ICO 转换器 - 开发文档

## 1. 技术栈

| 类别 | 技术 | 版本 |
|------|------|------|
| 框架 | Vue | 3.5.x |
| 语言 | TypeScript | 6.x |
| 构建工具 | Vite | 8.x |
| 包管理器 | npm | 10.x |

## 2. 项目结构

```
/workspace
├── index.html              # 入口 HTML
├── package.json            # 项目配置
├── vite.config.ts          # Vite 配置
├── tsconfig.json           # TypeScript 配置
├── doc/
│   ├── requirements.md     # 需求文档
│   ├── development.md      # 开发文档（本文件）
│   └── ownership.md       # 应用信息文档
├── public/                 # 静态资源目录
├── vite.plugins/           # Vite 插件目录
│   ├── ownership.ts        # 归属信息插件
│   └── js-banner.ts        # JS Banner 插件
└── src/
    ├── main.ts            # 应用入口
    ├── App.vue            # 根组件
    ├── style.css          # 全局样式
    ├── types.ts           # 类型定义
    ├── router/            # 路由配置
    │   └── index.ts       # 路由定义
    ├── views/             # 页面视图
    │   ├── Home.vue       # 首页
    │   └── Ownership.vue  # 应用信息页
    ├── components/
    │   ├── Navbar.vue     # 导航栏
    │   ├── Footer.vue     # 底部信息
    │   ├── PngToIco.vue   # PNG转ICO主组件
    │   ├── CropEditor.vue # 裁剪预览编辑器组件
    │   ├── CropControls.vue # 裁剪控制面板组件
    │   ├── ImageUploader.vue # 图片上传组件
    │   ├── ImagePreview.vue # 图片预览组件
    │   ├── SizeSelector.vue # 尺寸选择组件
    │   └── ToolCard.vue   # 工具卡片组件
    ├── composables/
    │   └── useCropTool.ts # 裁剪工具逻辑 composable
    └── utils/
        ├── icoGenerator.ts # ICO 文件生成工具
        └── svgPath.ts     # SVG 路径解析和绘制工具
```

## 3. 核心实现

### 3.1 ICO 文件格式

ICO 文件由以下部分组成：

```
+-------------------+
| Header (6 bytes) |  文件头：0-5
+-------------------+
| Directory Entry   |  目录条目：6-21（每个图像16字节）
| (16 bytes each)   |
+-------------------+
| Image Data        |  图像数据（PNG格式）
| (variable)        |
+-------------------+
```

**注意**：当前实现使用 PNG 格式嵌入 ICO，而不是传统的 BMP+AND mask 格式。PNG 格式原生支持透明度，与 Windows 资源管理器兼容性更好。

#### 文件头结构
| 偏移 | 大小 | 描述 |
|------|------|------|
| 0 | 2 | 保留字段，必须为 0 |
| 2 | 2 | 图像类型：1 = ICO |
| 4 | 2 | 图像数量 |

#### 目录条目结构
| 偏移 | 大小 | 描述 |
|------|------|------|
| 0 | 1 | 宽度（像素），0 表示 256 |
| 1 | 1 | 高度（像素），0 表示 256 |
| 2 | 1 | 颜色调色板数量（0 表示无调色板） |
| 3 | 1 | 保留字段，必须为 0 |
| 4 | 2 | 颜色平面数（1 = 平面） |
| 6 | 2 | 每个像素的位数（32 = BGRA） |
| 8 | 4 | 图像数据大小（字节） |
| 12 | 4 | 图像数据相对于文件起始的偏移 |

### 3.2 PNG 图像数据

当前 ICO 实现使用 PNG 格式嵌入每个尺寸的图像数据，而不是传统的 BMP+AND mask 格式。

#### PNG 格式优势
- 原生支持透明度（Alpha 通道）
- 无需复杂的 AND Mask 处理
- 文件体积更小
- 与 Windows 资源管理器兼容性更好

#### PNG 生成
```typescript
function canvasToPng(canvas: HTMLCanvasElement): Uint8Array {
  const dataUrl = canvas.toDataURL('image/png')
  const base64 = dataUrl.split(',')[1]
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}
```

### 3.3 关键算法

#### 创建 ICO 文件
```typescript
function createIco(croppedCanvas: HTMLCanvasElement, sizes: number[]): Uint8Array
```

1. 遍历每个选中的尺寸
2. 如果裁剪区域非正方形，保持比例缩放，边距透明
3. 缩放到目标尺寸
4. 使用 canvas.toDataURL('image/png') 获取 PNG 数据
5. 组装 ICO 文件结构（PNG 格式嵌入）

#### 裁剪并应用圆角
```typescript
function createCroppedImage(): HTMLCanvasElement
```

1. 根据裁剪区域坐标从原图裁剪
2. 如果使用钢笔路径裁剪，应用路径 clip
3. 如果有圆角设置，应用圆角蒙版
4. 返回处理后的 Canvas

#### 圆角实现
使用 Canvas 路径和 clip 机制实现圆角：
1. 创建临时 Canvas 绘制原图
2. 在主 Canvas 上创建圆角矩形路径（使用 arcTo 绘制四分之一圆弧）
3. 使用 clip() 限制绘制区域
4. 绘制原图（只显示圆角区域内部分）

#### 钢笔路径裁剪实现
使用 bezierCurveTo 绘制贝塞尔曲线路径：
1. 存储锚点数组，每个锚点包含 x, y, handleIn, handleOut
2. 绘制时使用 bezierCurveTo 连接各点
3. 使用 clip() 限制绘制区域为路径内部
4. 导出时根据 `getPathBounds()` 自动计算路径边界框作为裁剪区域

### 3.4 组件结构

#### PngToIco.vue

##### 状态定义

| 状态 | 类型 | 描述 |
|------|------|------|
| fileInput | Ref | 文件输入元素引用 |
| previewUrl | Ref | 图片预览 URL |
| fileName | Ref | 上传的文件名 |
| fileSize | Ref | 文件大小字符串 |
| imageWidth | Ref | 图片宽度 |
| imageHeight | Ref | 图片高度 |
| hasFile | Ref | 是否有文件上传 |
| isDragover | Ref | 是否拖拽悬停 |
| showSuccess | Ref | 显示成功消息 |
| selectedRatio | Ref | 选择的裁剪比例 |
| customWidth | Ref | 自定义裁剪宽度 |
| customHeight | Ref | 自定义裁剪高度 |
| cornerRadiusTL/TR/BL/BR | Ref | 四个角独立圆角半径 |
| imageScale | Ref | 显示比例（1-100） |
| cropTool | Ref | 裁剪工具模式：'rect' 或 'pen' |
| pathPoints | Ref | 钢笔工具锚点数组 |
| selectedPointIndex | Ref | 当前选中的锚点索引 |
| isDraggingPoint | Ref | 是否正在拖动锚点 |
| isDraggingHandle | Ref | 是否正在拖动控制手柄 |
| isDraggingPath | Ref | 是否正在拖动整个路径 |
| cropContainerRef | Ref | 裁剪容器元素引用 |
| previewImgRef | Ref | 预览图片元素引用 |
| cropX, cropY, cropW, cropH | Ref | 裁剪区域坐标和尺寸（像素单位） |
| isDragging | 变量 | 是否正在拖拽裁剪区 |
| isResizing | 变量 | 是否正在调整裁剪区大小 |
| resizeHandle | 变量 | 当前调整的句柄方向 |
| sizes | Ref | 尺寸选项数组 |
| currentFile | 变量 | 当前文件对象 |

##### 接口定义

```typescript
interface PathPoint {
  x: number
  y: number
  handleIn?: { x: number, y: number }
  handleOut?: { x: number, y: number }
}
```

##### 计算属性

| 属性 | 描述 |
|------|------|
| cropBoxStyle | 裁剪框样式（含缩放和圆角） |
| cropSizeText | 裁剪区域尺寸文本 |
| thumbnailStyle | 缩略图样式（含圆角） |
| overlayContainerStyle | 图片容器样式（含缩放） |
| scaledImageStyle | 图片缩放样式 |
| penPathD | SVG 路径 d 属性字符串 |

##### 方法列表

| 方法 | 描述 |
|------|------|
| formatFileSize | 格式化文件大小显示 |
| handleFile | 处理上传的文件 |
| initCropArea | 初始化裁剪区域 |
| getSelectedRatioValue | 获取当前选中的比例值（custom返回null） |
| onRatioClick | 比例按钮点击（点击自定义时填入当前尺寸） |
| onDrop | 处理拖拽放下事件 |
| onFileChange | 处理文件选择变化 |
| triggerFileInput | 触发文件输入 |
| changeFile | 更换文件 |
| onImageLoad | 图片加载完成回调 |
| getImageCoords | 获取鼠标在图片上的坐标 |
| onCropMouseDown | 裁剪区拖拽开始（矩形模式） |
| onResizeMouseDown | 调整大小开始 |
| onMouseMove | 鼠标移动处理 |
| onMouseUp | 鼠标释放 |
| onPenCanvasClick | 钢笔模式下点击添加锚点 |
| isPointInPath | 判断点是否在路径内部 |
| onSvgClick | SVG 点击（添加锚点） |
| onSvgMouseDown | SVG 鼠标按下（开始拖动路径） |
| onPathMouseDown | 路径区域鼠标按下 |
| onPointMouseDown | 锚点拖动开始 |
| onHandleMouseDown | 控制手柄拖动开始 |
| onPenMouseMove | 钢笔模式鼠标移动 |
| onPenMouseUp | 钢笔模式鼠标释放 |
| deleteSelectedPoint | 删除选中的锚点 |
| clearPath | 清空路径 |
| exportSvgPath | 导出 SVG path 字符串 |
| downloadSvgPath | 下载 SVG 文件 |
| copySvgPath | 复制 SVG path 到剪贴板 |
| parseSvgPath | 解析 SVG path 字符串 |
| importSvgPath | 导入 SVG path（支持自动缩放适配） |
| getPathBounds | 计算路径边界框 |
| onSvgFileChange | SVG 文件上传处理 |
| importFromInput | 从输入框导入 path |
| drawPath | 绘制路径到 Canvas |
| createCroppedImage | 创建裁剪并应用圆角后的图片 |
| createIco | 创建 ICO 文件数据 |
| canvasToPng | 将 Canvas 转换为 PNG 数据 |
| downloadIco | 下载 ICO 文件 |
| convert | 执行转换 |

##### 裁剪比例选项
- 1:1 - 正方形
- 4:3 - 4:3 矩形
- 16:9 - 16:9 矩形
- 自定义 - 用户输入具体宽高像素值（点击时自动填入当前裁剪框尺寸）

##### 裁剪工具模式
- 矩形模式（rect）：使用传统矩形裁剪框
- 钢笔模式（pen）：使用钢笔工具自定义裁剪形状

### 3.5 组件结构详解

#### CropEditor.vue - 裁剪预览编辑器

负责图片预览、裁剪框显示、钢笔路径绘制和缩放滑动条。

**Props:**

| 属性 | 类型 | 描述 |
|------|------|------|
| previewUrl | string | 图片预览 URL |
| imageWidth | number | 图片宽度 |
| imageHeight | number | 图片高度 |
| imageScale | number | 显示比例（1-100） |
| cropTool | CropTool | 裁剪工具模式 |
| cropBoxStyle | object | 裁剪框样式 |
| overlayContainerStyle | object | 容器样式 |
| scaledImageStyle | object | 图片缩放样式 |
| penPathD | string | SVG 路径 d 属性 |
| pathPoints | PathPoint[] | 钢笔工具锚点数组 |
| selectedPointIndex | number | 当前选中的锚点索引 |
| pathRotation | number | 路径旋转角度 |
| pathCenter | object | 路径中心点坐标 |

**Emits:**

| 事件 | 参数 | 描述 |
|------|------|------|
| image-load | - | 图片加载完成 |
| crop-mousedown | MouseEvent | 裁剪框拖拽开始 |
| resize-mousedown | MouseEvent, handle | 调整大小开始 |
| svg-click | MouseEvent | SVG 点击（添加锚点） |
| svg-mousedown | MouseEvent | SVG 鼠标按下（开始拖动路径） |
| path-mousedown | MouseEvent | 路径区域鼠标按下 |
| point-mousedown | MouseEvent, index | 锚点拖动开始 |
| handle-mousedown | MouseEvent, index, type | 控制手柄拖动开始 |
| rotate-mousedown | MouseEvent | 旋转控制开始 |
| update:imageScale | number | 缩放比例更新 |

**核心功能:**
- 预览图固定为 400x400 大小
- 显示比例滑动条在预览图右侧，支持拖拽调整
- 矩形模式和钢笔模式共用预览区域
- 钢笔模式支持锚点拖动、路径整体拖动、旋转控制

#### CropControls.vue - 裁剪控制面板

负责裁剪比例选择、圆角设置、SVG Path 导入导出。

**核心功能:**
- 裁剪比例选择按钮（1:1, 4:3, 16:9, 自定义）
- 自定义尺寸输入框
- 4个角独立圆角半径设置
- 钢笔模式：SVG Path 导入/导出、删除锚点、清除路径

#### useCropTool.ts - 裁剪工具逻辑 Composable

核心状态管理和交互逻辑。

**关键状态:**

| 状态 | 类型 | 描述 |
|------|------|------|
| cropX, cropY | Ref | 裁剪区域左上角坐标 |
| cropW, cropH | Ref | 裁剪区域宽高 |
| imageScale | Ref | 显示比例（1-100） |
| cropTool | Ref | 裁剪工具模式 |
| pathPoints | Ref | 钢笔工具锚点数组 |
| selectedPointIndex | Ref | 当前选中的锚点索引 |
| pathRotation | Ref | 路径旋转角度 |

**关键计算属性:**

| 属性 | 描述 |
|------|------|
| OVERLAY_SIZE | 固定容器大小（400） |
| baseScale | 图片fit到400框的比例 |
| imageOffset | 图片在容器中的偏移 {x, y, scale} |
| scaledImageStyle | 带偏移的图片样式 |
| cropBoxStyle | 使用imageOffset定位的裁剪框样式 |

**坐标系统:**
- 预览区域固定 400x400
- `baseScale` 计算图片fit到400框的比例
- `zoomScale` = `imageScale / 100`
- `imageOffset.scale` = `baseScale * zoomScale`
- `getImageCoords` 使用 `e.offsetX / offset.scale` 获取图片坐标

### 3.6 SVG Path 工具函数 (svgPath.ts)

| 函数 | 描述 |
|------|------|
| parseSvgPath | 解析 SVG path 字符串为锚点数组 |
| exportSvgPath | 将锚点数组导出为 SVG path 字符串 |
| getPathBounds | 计算路径边界框 |
| drawPath | 绘制路径到 Canvas |
| isPointInPath | 判断点是否在路径内部 |
| fitPathToBounds | 将路径缩放适配到目标边界框 |
| parseSvgFile | 解析 SVG 文件提取 path 数据 |

**支持的 SVG 命令:** M, L, H, V, C, c, Q, q, S, s, Z

### 3.7 ICO 生成器 (icoGenerator.ts)

| 函数 | 描述 |
|------|------|
| createIco | 创建 ICO 文件数据 |
| canvasToPng | 将 Canvas 转换为 PNG 字节数组 |

## 4. 开发命令

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产版本
npm run preview
```

## 5. 注意事项

### 透明背景处理
- Canvas 的 `clearRect()` 确保透明背景
- AND Mask 中 alpha < 128 的像素标为透明
- 确保 ICO 查看器支持 32 位 Alpha 通道

### 圆角处理
- 使用 Canvas clip() 机制实现圆角
- 使用 arcTo() 绘制四分之一圆弧（相比 quadraticCurveTo 更精确）
- 圆角半径最大值为图片宽高的一半
- 支持4个角独立设置圆角半径
- 圆角仅在矩形裁剪模式下可用

### 裁剪区域交互
- 矩形模式：裁剪区可拖拽移动，8个调整句柄支持缩放
- 钢笔模式：点击添加锚点，拖动锚点移动位置，拖动路径内部移动整个路径
- 保持比例约束（当选择固定比例时）
- 拖拽时实时显示尺寸

### 钢笔工具交互
- 点击空白区域添加锚点
- 点击锚点并拖动移动单个锚点
- 点击路径内部并拖动移动整个路径
- 支持贝塞尔曲线控制手柄（handleIn/handleOut）
- 删除锚点、清除路径功能

### 浏览器兼容性
- 使用 `Uint8Array` 和 `DataView` 处理二进制数据
- 使用 `URL.createObjectURL()` 实现文件下载
- 鼠标事件使用全局监听确保拖拽流畅

### 版本更新
- v2.2.1: 修复 SVG 覆盖层与图片定位不一致问题，修复钢笔模式拖动路径时边界卡顿问题，大图片不再自动缩放适应容器
- v2.2.0: 改进预览区域交互体验，修复钢笔模式坐标定位和拖动问题
- v2.1.0: ICO 使用 PNG 格式嵌入、SVG Path 导入导出、钢笔模式路径边界自动裁剪、比例缩放边距透明
- v2.0.0: 多格式支持、4角独立圆角、钢笔工具、显示比例调节
- v1.x.x: 初始版本，基础 PNG 转 ICO 功能
