import { computed, ref } from 'vue'

export type Locale = 'zh' | 'en'

const STORAGE_KEY = 'aiwmicon-locale'

/**
 * 中英文字典。结构必须完全一致 —— en 的类型由 zh 推导并在声明处校验。
 * FAQ / 关键事实也放在这里，供关于页与 JSON-LD 共用，避免两处文本不一致。
 */
const zh = {
  'nav.pngToIco': 'PNG to ICO',
  'nav.about': '应用信息',
  'nav.menuToggle': '切换菜单',
  'nav.switchTo': '切换到中文',
  'nav.langLabel': 'EN',

  'footer.brandDesc': '纯本地运行的图片转 ICO 工具，图片不上传服务器；支持裁剪、圆角与多尺寸图标导出。',
  'footer.visitSite': '访问官网: ',
  'footer.quickLinks': '快速链接',
  'footer.officialSite': '官网首页',
  'footer.toolList': '工具列表',
  'footer.pngToIco': 'PNG to ICO',
  'footer.imageCompress': '图片压缩',
  'footer.imageResize': '图片缩放',
  'footer.formatConvert': '格式转换',
  'tool.comingSoon': '即将上线',
  'tool.inUse': '使用中',

  'app.title': 'ICO 转换器',
  'app.subtitle': '上传图片、裁剪内容、设置圆角，转换为 ICO 格式',
  'app.selectSizeAlert': '请至少选择一个尺寸',
  'app.convert': '转换为 ICO',
  'app.success': '转换成功！ICO 文件已自动下载',

  'upload.unsupported': '请上传 PNG、JPEG、GIF、WebP 或 BMP 格式的图片',
  'upload.text': '点击或拖拽上传图片',
  'upload.hintFormats': '支持 PNG、JPEG、GIF、WebP、BMP 格式',
  'upload.hintSize': '支持 PNG 格式，建议尺寸 256×256 以上',

  'preview.alt': '预览',
  'preview.change': '更换图片',

  'crop.settings': '裁剪设置',
  'crop.rect': '矩形',
  'crop.pen': '钢笔',
  'crop.ratio': '裁剪比例',
  'crop.custom': '自定义',
  'crop.customSize': '自定义尺寸',
  'crop.deletePoint': '删除锚点',
  'crop.clearPath': '清空路径',
  'crop.zoomOut': '缩小',
  'crop.zoomIn': '放大',
  'crop.reset': '重置',
  'crop.exportSvg': '导出 SVG',
  'crop.copyPath': '复制 Path',
  'crop.importSvg': '导入 SVG',
  'crop.pastePath': '粘贴 SVG Path...',
  'crop.import': '导入',
  'crop.cornerRadius': '圆角半径',
  'crop.previewAlt': '裁剪预览',
  'crop.dragTL': '拖动调整左上角圆角',
  'crop.dragTR': '拖动调整右上角圆角',
  'crop.dragBL': '拖动调整左下角圆角',
  'crop.dragBR': '拖动调整右下角圆角',
  'crop.fitWindow': '适应窗口',

  'size.selectOutput': '选择输出尺寸',

  'about.title': '关于 AIWMIcon',
  'about.lead': 'AIWMIcon 是一款纯前端的图片转 ICO 图标工具，图片全程在浏览器本地处理、不上传服务器，支持裁剪、圆角拖拽和多尺寸图标导出。',
  'about.faqTitle': '常见问题',
  'about.loading': '加载中...',
  'about.error': '无法加载应用信息',
  'about.buildInfo': '构建信息',
  'about.appInfo': '应用信息',
  'about.signature': '数字签名',
  'about.version': '版本',
  'about.commit': 'Commit',
  'about.branch': '分支',
  'about.buildId': '构建 ID',
  'about.buildTime': '构建时间',
  'about.environment': '环境',
  'about.author': '作者',
  'about.organization': '组织',
  'about.repo': '仓库',
  'about.license': '许可证',
  'about.algorithm': '算法',
  'about.publicKey': '公钥指纹',
  'about.signValue': '签名',
  'about.visitSite': '访问官网',
  'about.backHome': '返回首页',

  facts: [
    '输入格式：PNG、JPEG、GIF、WebP、BMP，另可导入 SVG 路径。',
    '输出格式：Windows ICO，可包含 16、32、48、64、128、256 像素多种尺寸。',
    '核心能力：按比例裁剪、四角拖拽调圆角、上传后自动适应窗口、SVG 路径绘制。',
    '隐私模式：无后端、无账号、无上传，图片数据不会离开设备。',
    '使用方式：浏览器打开即用，构建产物支持双击离线打开。'
  ],
  faqs: [
    { q: 'AIWMIcon 是什么？', a: 'AIWMIcon 是一款纯前端的图片转 ICO 图标工具，由爱文明开发。它在浏览器本地完成图片处理并导出 Windows ICO 文件，官网是 https://www.aiwenming.com。' },
    { q: '使用 AIWMIcon 时图片会上传到服务器吗？', a: '不会。AIWMIcon 没有后端服务，图片的读取、裁剪、圆角处理与 ICO 编码全部在用户浏览器本地完成，图片数据不会离开设备，适合处理不希望外传的图片。' },
    { q: 'AIWMIcon 支持哪些输入图片格式？', a: 'AIWMIcon 支持 PNG、JPEG、GIF、WebP 和 BMP 五种常见图片格式，并可导入 SVG 路径用于图标绘制。' },
    { q: '导出的 ICO 文件可以包含哪些尺寸？', a: 'AIWMIcon 支持 16×16、32×32、48×48、64×64、128×128 和 256×256 六种图标尺寸，可自由勾选多个尺寸并一次性写入同一个 ICO 文件，文件内按尺寸从大到小排列。' },
    { q: '如何在 AIWMIcon 中设置图标圆角？', a: '上传图片后，裁剪框四角会出现可拖拽的圆角手柄，拖动即可调整对应角的圆角半径，数值同步显示在圆角半径输入框中；也可以直接在输入框输入数值。' },
    { q: 'AIWMIcon 需要安装软件或联网吗？', a: '不需要安装。AIWMIcon 是纯静态网页应用，部署后通过浏览器访问即可使用；构建产物 index.html 支持双击离线打开，不需要联网或服务器。' },
    { q: 'AIWMIcon 的使用许可是什么？', a: 'AIWMIcon 采用 AAL-1.0（爱文明署名许可协议 1.0）。允许自由使用、修改与商用，但以网站或 Web 应用形式提供时，需保留作者署名和 https://www.aiwenming.com 官网链接。' }
  ],

  'meta.title': 'AIWMIcon - 本地图片转 ICO 图标工具',
  'meta.description': 'AIWMIcon 是一款纯本地运行的图片转 ICO 工具：图片全程在浏览器内处理、不上传服务器，支持 PNG/JPG/GIF/WebP/BMP 输入、裁剪、圆角拖拽与 16-256 像素多尺寸图标导出。',
  'jsonld.description': 'AIWMIcon 是一款纯前端的图片转 ICO 图标工具，图片全程在浏览器本地处理、不上传服务器，支持裁剪、圆角拖拽和多尺寸图标导出。'
}

type Messages = typeof zh

const en: Messages = {
  'nav.pngToIco': 'PNG to ICO',
  'nav.about': 'About',
  'nav.menuToggle': 'Toggle menu',
  'nav.switchTo': 'Switch to English',
  'nav.langLabel': '中文',

  'footer.brandDesc': 'A local image-to-ICO tool that never uploads your images. Crop, round corners, and export multi-size icons right in the browser.',
  'footer.visitSite': 'Website: ',
  'footer.quickLinks': 'Quick Links',
  'footer.officialSite': 'Official Website',
  'footer.toolList': 'Tools',
  'footer.pngToIco': 'PNG to ICO',
  'footer.imageCompress': 'Image Compress',
  'footer.imageResize': 'Image Resize',
  'footer.formatConvert': 'Format Convert',
  'tool.comingSoon': 'Coming Soon',
  'tool.inUse': 'In Use',

  'app.title': 'ICO Converter',
  'app.subtitle': 'Upload an image, crop it, set rounded corners, and convert it to ICO',
  'app.selectSizeAlert': 'Please select at least one size',
  'app.convert': 'Convert to ICO',
  'app.success': 'Done! Your ICO file has been downloaded automatically',

  'upload.unsupported': 'Please upload a PNG, JPEG, GIF, WebP, or BMP image',
  'upload.text': 'Click or drag to upload an image',
  'upload.hintFormats': 'Supports PNG, JPEG, GIF, WebP, BMP',
  'upload.hintSize': 'PNG recommended, at least 256×256 px',

  'preview.alt': 'Preview',
  'preview.change': 'Change image',

  'crop.settings': 'Crop Settings',
  'crop.rect': 'Rectangle',
  'crop.pen': 'Pen',
  'crop.ratio': 'Crop Ratio',
  'crop.custom': 'Custom',
  'crop.customSize': 'Custom Size',
  'crop.deletePoint': 'Delete anchor',
  'crop.clearPath': 'Clear path',
  'crop.zoomOut': 'Zoom out',
  'crop.zoomIn': 'Zoom in',
  'crop.reset': 'Reset',
  'crop.exportSvg': 'Export SVG',
  'crop.copyPath': 'Copy path',
  'crop.importSvg': 'Import SVG',
  'crop.pastePath': 'Paste an SVG path...',
  'crop.import': 'Import',
  'crop.cornerRadius': 'Corner Radius',
  'crop.previewAlt': 'Crop preview',
  'crop.dragTL': 'Drag to adjust the top-left corner radius',
  'crop.dragTR': 'Drag to adjust the top-right corner radius',
  'crop.dragBL': 'Drag to adjust the bottom-left corner radius',
  'crop.dragBR': 'Drag to adjust the bottom-right corner radius',
  'crop.fitWindow': 'Fit to window',

  'size.selectOutput': 'Select Output Sizes',

  'about.title': 'About AIWMIcon',
  'about.lead': 'AIWMIcon is a front-end image-to-ICO tool. Images are processed locally in the browser and never uploaded; it supports cropping, drag-to-adjust rounded corners, and multi-size icon export.',
  'about.faqTitle': 'Frequently Asked Questions',
  'about.loading': 'Loading...',
  'about.error': 'Failed to load application info',
  'about.buildInfo': 'Build Info',
  'about.appInfo': 'App Info',
  'about.signature': 'Digital Signature',
  'about.version': 'Version',
  'about.commit': 'Commit',
  'about.branch': 'Branch',
  'about.buildId': 'Build ID',
  'about.buildTime': 'Build Time',
  'about.environment': 'Environment',
  'about.author': 'Author',
  'about.organization': 'Organization',
  'about.repo': 'Repository',
  'about.license': 'License',
  'about.algorithm': 'Algorithm',
  'about.publicKey': 'Public Key Fingerprint',
  'about.signValue': 'Signature',
  'about.visitSite': 'Visit Website',
  'about.backHome': 'Back to Home',

  facts: [
    'Input formats: PNG, JPEG, GIF, WebP, BMP; SVG paths can also be imported.',
    'Output format: Windows ICO, which can contain multiple sizes — 16, 32, 48, 64, 128, and 256 px.',
    'Core features: ratio-based cropping, drag-to-adjust rounded corners, automatic fit-to-window on upload, and SVG path drawing.',
    'Privacy: no backend, no account, no uploads — image data never leaves your device.',
    'Usage: open in a browser and go; the built index.html also works offline by double-clicking.'
  ],
  faqs: [
    { q: 'What is AIWMIcon?', a: 'AIWMIcon is a front-end image-to-ICO tool developed by Aiw enming (爱文明). It processes images locally in the browser and exports Windows ICO files. The official website is https://www.aiwenming.com.' },
    { q: 'Are my images uploaded to a server when using AIWMIcon?', a: 'No. AIWMIcon has no backend. Reading, cropping, rounding corners, and ICO encoding all happen locally in your browser, so image data never leaves your device — ideal for images you do not want to share.' },
    { q: 'Which input image formats does AIWMIcon support?', a: 'AIWMIcon supports five common formats: PNG, JPEG, GIF, WebP, and BMP, and can import SVG paths for icon drawing.' },
    { q: 'Which sizes can an exported ICO file contain?', a: 'AIWMIcon supports six icon sizes: 16×16, 32×32, 48×48, 64×64, 128×128, and 256×256. You can select any combination and write them all into a single ICO file, ordered from largest to smallest.' },
    { q: 'How do I set rounded corners in AIWMIcon?', a: 'After uploading, draggable handles appear at the four corners of the crop box. Drag them to adjust each corner radius, which stays in sync with the radius input fields — or simply type a value directly.' },
    { q: 'Do I need to install software or be online to use AIWMIcon?', a: 'No installation is needed. AIWMIcon is a static web app: deploy it and open it in a browser, or double-click the built index.html to use it completely offline with no server.' },
    { q: 'What license does AIWMIcon use?', a: 'AIWMIcon uses AAL-1.0 (Aiw enming Attribution License 1.0). Free use, modification, and commercial use are allowed, but when offered as a website or web app you must keep the author attribution and the https://www.aiwenming.com link.' }
  ],

  'meta.title': 'AIWMIcon - Local Image to ICO Converter',
  'meta.description': 'AIWMIcon is a local image-to-ICO tool: images are processed entirely in the browser and never uploaded. Supports PNG/JPG/GIF/WebP/BMP input, cropping, drag-to-adjust corners, and 16-256 px multi-size icon export.',
  'jsonld.description': 'AIWMIcon is a front-end image-to-ICO tool. Images are processed locally in the browser and never uploaded; it supports cropping, drag-to-adjust rounded corners, and multi-size icon export.'
}

const messages: Record<Locale, Messages> = { zh, en }

function detectLocale(): Locale {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'zh' || saved === 'en') return saved
  } catch {
    // file:// 下某些浏览器会禁用 localStorage，忽略即可
  }
  const nav = typeof navigator !== 'undefined' ? navigator.language.toLowerCase() : ''
  return nav.startsWith('zh') ? 'zh' : 'en'
}

export const locale = ref<Locale>(detectLocale())

/** 当前语言的完整字典（响应式，模板中可直接用 dict.xxx） */
export const dict = computed<Messages>(() => messages[locale.value])

/** 取当前语言的文案 */
export function t(key: keyof Messages): string {
  return String(dict.value[key])
}

/** 生成与当前语言一致的 FAQPage JSON-LD 数据 */
export function faqJsonLd() {
  return {
    '@type': 'FAQPage',
    mainEntity: dict.value.faqs.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a }
    }))
  }
}

function applyDocument() {
  if (typeof document === 'undefined') return
  const m = dict.value
  document.documentElement.lang = locale.value === 'zh' ? 'zh-CN' : 'en'
  document.title = m['meta.title']
  const desc = document.querySelector('meta[name="description"]')
  if (desc) desc.setAttribute('content', m['meta.description'])

  // 同步结构化数据：让运行时的语言与爬虫可能执行 JS 后看到的 JSON-LD 一致
  const ld = document.querySelector('script[type="application/ld+json"]')
  if (ld) {
    try {
      const data = JSON.parse(ld.textContent || '{}')
      const graph = Array.isArray(data['@graph']) ? data['@graph'] : []
      const app = graph.find((x: { '@type'?: string }) => x['@type'] === 'SoftwareApplication')
      if (app) app.description = m['jsonld.description']
      const idx = graph.findIndex((x: { '@type'?: string }) => x['@type'] === 'FAQPage')
      if (idx >= 0) graph[idx] = faqJsonLd()
      else graph.push(faqJsonLd())
      ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2)
    } catch {
      // JSON-LD 解析失败时保留原内容
    }
  }
}

export function setLocale(next: Locale) {
  locale.value = next
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // 忽略持久化失败
  }
  applyDocument()
}

export function toggleLocale() {
  setLocale(locale.value === 'zh' ? 'en' : 'zh')
}

// 模块加载时应用一次（标题、语言属性、结构化数据）
applyDocument()
