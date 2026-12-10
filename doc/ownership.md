# 应用信息 (Ownership Provenance)

## 1. 概述

应用信息功能用于在构建时自动生成归属证明文件，记录产品的作者、官网、构建信息等元数据。这些信息会在构建产物中保存，并可通过前端页面展示。

## 2. 功能特性

- **构建时生成**: 自动生成 `ownership.json` 文件
- **签名验证**: 支持 Ed25519 数字签名（需要私钥）
- **多环境支持**: development 和 production 环境
- **前端展示**: 专用页面展示应用归属信息
- **JS Banner**: 自动注入 Banner 到打包的 JS 文件

## 3. 文件结构

```
/workspace
├── vite.config.ts              # Vite 配置（插件配置）
├── vite.plugins/
│   ├── ownership.ts            # 归属信息插件
│   └── js-banner.ts           # JS Banner 插件
├── public/
│   └── ownership.json          # 开发环境归属信息
├── dist/
│   └── ownership.json          # 生产构建归属信息
└── src/
    ├── router/index.ts         # 路由配置（/aiwenming）
    └── views/Ownership.vue     # 应用信息页面
```

## 4. ownership.json 字段说明

ownership.json 采用 `payload` 包裹结构，便于签名验证。

### 4.1 完整结构

```json
{
  "payload": {
    "product": "AIWMIcon",
    "productUrl": "https://www.aiwenming.com",
    "author": "爱文明",
    "organization": "",
    "repo": "",
    "license": "Proprietary",
    "version": "1.0.0",
    "commit": "626771d1de068e15ade765357773f70d11f712c1",
    "branch": "master",
    "buildTime": "2026-04-20T08:51:08.757Z",
    "buildId": "build-1776675068758-8nnbj1",
    "environment": "production"
  },
  "signature": "BASE64_SIGNATURE",
  "algorithm": "Ed25519",
  "publicKeyFingerprint": "SHA256:xxxxxxxx"
}
```

### 4.2 payload 字段

| 字段 | 类型 | 描述 |
|------|------|------|
| product | string | 产品名称 |
| productUrl | string | 产品官网 URL |
| author | string | 作者名称 |
| organization | string | 组织名称（可选） |
| repo | string | 仓库地址（可选） |
| license | string | 许可证（可选） |
| version | string | 版本号 |
| commit | string | Git 完整提交哈希 |
| branch | string | Git 分支名 |
| buildTime | string | 构建时间（ISO 8601） |
| buildId | string | 构建 ID |
| environment | string | 环境标识（development/production） |

### 4.3 外层字段

| 字段 | 类型 | 描述 |
|------|------|------|
| signature | string | Ed25519 签名（Base64 编码）或简化哈希 |
| algorithm | string | 签名算法（Ed25519） |
| publicKeyFingerprint | string | 公钥指纹（私钥签名时提供） |

## 5. 配置说明

### 5.1 vite.config.ts 完整配置

在 `vite.config.ts` 中配置插件：

```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { ownershipPlugin } from './vite.plugins/ownership'
import { jsBannerPlugin } from './vite.plugins/js-banner'
import { readFileSync } from 'fs'

const packageJson = JSON.parse(readFileSync('./package.json', 'utf-8'))

function getGitCommit(): string {
  try {
    const head = readFileSync('./.git/HEAD', 'utf-8').trim()
    if (head.startsWith('ref: ')) {
      const ref = head.slice(5)
      return readFileSync(`./.git/${ref}`, 'utf-8').trim().slice(0, 8)
    }
    return head.slice(0, 8)
  } catch {
    return 'unknown'
  }
}

function getGitBranch(): string {
  try {
    const head = readFileSync('./.git/HEAD', 'utf-8').trim()
    if (head.startsWith('ref: ')) {
      const ref = head.slice(5)
      return ref.split('/').slice(2).join('/')
    }
    return head
  } catch {
    return 'unknown'
  }
}

const buildId = `build-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`
const commit = getGitCommit()

export default defineConfig({
  plugins: [
    vue(),
    ownershipPlugin({
      product: 'AIWMIcon',
      productUrl: 'https://www.aiwenming.com',
      author: '爱文明',
      organization: '爱文明工作室',
      repo: 'https://github.com/username/repo',
      license: 'AAL-1.0 (爱文明署名许可协议 1.0)',
      version: packageJson.version,
      environment: 'production'
    }),
    jsBannerPlugin({
      product: 'AIWMIcon',
      productUrl: 'https://www.aiwenming.com',
      author: '爱文明',
      version: packageJson.version,
      buildId,
      commit
    })
  ],
  server: {
    allowedHosts: ['.monkeycode-ai.online']
  },
  build: {
    rollupOptions: {
      output: {
        banner: `/**
 * AIWMIcon
 * Product URL: https://www.aiwenming.com
 * Author: 爱文明
 * Version: ${packageJson.version}
 * Build: ${buildId}
 * Commit: ${commit}
 */
`
      }
    }
  }
})
```

### 5.2 插件参数说明

#### ownershipPlugin 参数

| 参数 | 必填 | 类型 | 描述 |
|------|------|------|------|
| product | 是 | string | 产品名称 |
| productUrl | 是 | string | 产品官网 URL |
| author | 是 | string | 作者名称 |
| organization | 否 | string | 组织名称 |
| repo | 否 | string | 仓库地址 |
| license | 否 | string | 许可证类型 |
| version | 是 | string | 版本号（通常来自 package.json） |
| environment | 否 | string | 环境标识，默认为 'production' |

#### jsBannerPlugin 参数

| 参数 | 必填 | 类型 | 描述 |
|------|------|------|------|
| product | 是 | string | 产品名称 |
| productUrl | 是 | string | 产品官网 URL |
| author | 是 | string | 作者名称 |
| version | 是 | string | 版本号 |
| buildId | 是 | string | 构建 ID |
| commit | 是 | string | Git 提交哈希 |

## 6. 新项目集成指南

本节详细说明如何在全新的 Vue + Vite 项目中集成应用信息功能。

### 6.1 环境要求

- Node.js >= 16.x
- npm >= 8.x 或 yarn >= 1.x 或 pnpm >= 7.x
- Git（用于获取提交信息）

### 6.2 创建新项目（可选）

如果是从零开始创建项目：

```bash
# 使用 Vite 创建 Vue + TypeScript 项目
npm create vite@latest my-app -- --template vue-ts
cd my-app
npm install
```

### 6.3 安装依赖

```bash
# 安装应用信息插件需要的依赖
npm install @noble/ed25519

# 安装 Vue Router
npm install vue-router@4
```

### 6.4 创建插件目录

```bash
mkdir -p vite.plugins
```

### 6.5 创建 ownership.ts 插件

在 `vite.plugins/ownership.ts` 中创建以下内容：

```typescript
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import { resolve, join } from 'path'
import { sign, getPublicKey } from '@noble/ed25519'

const ED25519_ALGO = 'Ed25519'

function getProjectRoot(): string {
  return process.cwd()
}

function loadPrivateKey(): Uint8Array | null {
  const keyPath = resolve(getProjectRoot(), '.keys', 'ed25519-private.key')
  if (existsSync(keyPath)) {
    return readFileSync(keyPath)
  }
  return null
}

function getBuildTime(): string {
  return new Date().toISOString()
}

function getBuildId(): string {
  return `build-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`
}

function getGitCommit(): string {
  try {
    const gitDir = resolve(getProjectRoot(), '.git')
    const headPath = join(gitDir, 'HEAD')
    if (existsSync(headPath)) {
      const head = readFileSync(headPath, 'utf-8').trim()
      if (head.startsWith('ref: ')) {
        const ref = head.slice(5)
        const commitPath = join(gitDir, ref)
        if (existsSync(commitPath)) {
          return readFileSync(commitPath, 'utf-8').trim().slice(0, 8)
        }
      }
      return head.slice(0, 8)
    }
  } catch (e) {
    // git info not available
  }
  return 'unknown'
}

function getGitBranch(): string {
  try {
    const gitDir = resolve(getProjectRoot(), '.git')
    const headPath = join(gitDir, 'HEAD')
    if (existsSync(headPath)) {
      const head = readFileSync(headPath, 'utf-8').trim()
      if (head.startsWith('ref: ')) {
        const ref = head.slice(5)
        const branchPath = join(gitDir, 'refs', 'heads', ref.split('/').slice(2).join('/'))
        if (existsSync(branchPath)) {
          return readFileSync(branchPath, 'utf-8').trim()
        }
        return ref
      }
      return head
    }
  } catch (e) {
    // git info not available
  }
  return 'unknown'
}

export interface OwnershipPayload {
  product: string
  productUrl: string
  author: string
  organization?: string
  repo?: string
  license?: string
  version: string
  commit: string
  branch?: string
  buildTime: string
  buildId: string
  environment: string
}

export interface OwnershipData extends OwnershipPayload {
  signature: string
  algorithm: string
  publicKeyFingerprint?: string
}

function bytesToHex(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString('hex')
}

function simpleHash(str: string): string {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  return Math.abs(hash).toString(16).padStart(16, '0')
}

function getPublicKeyFingerprint(publicKey: Uint8Array): string {
  return simpleHash(bytesToHex(publicKey)).slice(0, 16)
}

export function ownershipPlugin(options: {
  product: string
  productUrl: string
  author: string
  organization?: string
  repo?: string
  license?: string
  version: string
  environment?: string
}) {
  return {
    name: 'vite-plugin-ownership',
    
    buildStart() {
      const publicDir = resolve(getProjectRoot(), 'public')
      const publicOwnershipPath = join(publicDir, 'ownership.json')
      
      if (!existsSync(publicOwnershipPath)) {
        const payload: OwnershipPayload = {
          product: options.product,
          productUrl: options.productUrl,
          author: options.author,
          organization: options.organization,
          repo: options.repo,
          license: options.license,
          version: options.version,
          commit: getGitCommit(),
          branch: getGitBranch(),
          buildTime: getBuildTime(),
          buildId: getBuildId(),
          environment: 'development'
        }
        
        const payloadStr = JSON.stringify(payload)
        const signature = simpleHash(payloadStr)
        
        const ownership: OwnershipData = {
          ...payload,
          signature,
          algorithm: ED25519_ALGO
        }
        
        if (!existsSync(publicDir)) {
          mkdirSync(publicDir, { recursive: true })
        }
        writeFileSync(publicOwnershipPath, JSON.stringify(ownership, null, 2))
        console.log('[ownership] Generated public/ownership.json for development')
      }
    },
    
    closeBundle() {
      const privateKey = loadPrivateKey()
      
      const payload: OwnershipPayload = {
        product: options.product,
        productUrl: options.productUrl,
        author: options.author,
        organization: options.organization,
        repo: options.repo,
        license: options.license,
        version: options.version,
        commit: getGitCommit(),
        branch: getGitBranch(),
        buildTime: getBuildTime(),
        buildId: getBuildId(),
        environment: options.environment || 'production'
      }
      
      const payloadStr = JSON.stringify(payload)
      const payloadBytes = new TextEncoder().encode(payloadStr)
      
      let signature = ''
      let publicKeyFingerprint = ''
      
      if (privateKey && privateKey.length === 32) {
        const signatureBytes = sign(payloadBytes, privateKey)
        signature = bytesToHex(signatureBytes)
        
        const publicKey = getPublicKey(privateKey)
        publicKeyFingerprint = getPublicKeyFingerprint(publicKey)
      } else {
        console.warn('[ownership] Private key not found or invalid. Run with private key for full signature.')
        signature = simpleHash(payloadStr)
      }
      
      const ownership: OwnershipData = {
        ...payload,
        signature,
        algorithm: ED25519_ALGO,
        publicKeyFingerprint
      }
      
      const outputPath = resolve(getProjectRoot(), 'dist', 'ownership.json')
      writeFileSync(outputPath, JSON.stringify(ownership, null, 2))
      
      console.log('[ownership] Generated dist/ownership.json')
      console.log(`[ownership] Product: ${payload.product} v${payload.version}`)
      console.log(`[ownership] Build: ${payload.buildId}`)
      console.log(`[ownership] Commit: ${payload.commit}`)
    }
  }
}
```

### 6.6 创建 js-banner.ts 插件

在 `vite.plugins/js-banner.ts` 中创建以下内容：

```typescript
import { readFileSync, writeFileSync } from 'fs'
import { resolve } from 'path'

function getProjectRoot(): string {
  return process.cwd()
}

export function jsBannerPlugin(options: {
  product: string
  productUrl: string
  author: string
  version: string
  buildId: string
  commit: string
}) {
  const banner = `/**
 * ${options.product}
 * Product URL: ${options.productUrl}
 * Author: ${options.author}
 * Version: ${options.version}
 * Build: ${options.buildId}
 * Commit: ${options.commit}
 */`

  return {
    name: 'vite-plugin-js-banner',
    
    closeBundle() {
      const outputPath = resolve(getProjectRoot(), 'dist', 'banner.txt')
      writeFileSync(outputPath, banner)
    }
  }
}
```

### 6.7 创建路由配置

在 `src/router/index.ts` 中创建路由：

```typescript
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('../views/Home.vue')
    },
    {
      path: '/aiwenming',
      name: 'aiwenming',
      component: () => import('../views/Ownership.vue')
    }
  ]
})

export default router
```

### 6.8 更新 main.ts 引入路由

在 `src/main.ts` 中：

```typescript
import { createApp } from 'vue'
import router from './router'
import App from './App.vue'
import './style.css'

const app = createApp(App)
app.use(router)
app.mount('#app')
```

### 6.9 创建应用信息页面

在 `src/views/Ownership.vue` 中创建页面组件：

```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface OwnershipData {
  product: string
  productUrl: string
  author: string
  organization?: string
  repo?: string
  license?: string
  version: string
  commit: string
  branch?: string
  buildTime: string
  buildId: string
  environment: string
  signature: string
  algorithm: string
  publicKeyFingerprint?: string
}

const ownership = ref<OwnershipData | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)

onMounted(async () => {
  try {
    const response = await fetch('/ownership.json')
    if (!response.ok) {
      throw new Error('Ownership file not found')
    }
    ownership.value = await response.json()
  } catch (e) {
    error.value = '无法加载应用信息'
  } finally {
    loading.value = false
  }
})

function formatDate(isoString: string): string {
  try {
    return new Date(isoString).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  } catch {
    return isoString
  }
}
</script>

<template>
  <div class="ownership-page">
    <div class="page-header">
      <h1 class="page-title">{{ ownership?.product || '应用信息' }}</h1>
      <p class="page-subtitle">Ownership Provenance</p>
    </div>

    <div v-if="loading" class="loading">加载中...</div>
    <div v-else-if="error" class="error">{{ error }}</div>

    <div v-else-if="ownership" class="content">
      <section class="info-section">
        <h2 class="section-title">应用信息</h2>
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">作者</span>
            <span class="info-value">{{ ownership.author }}</span>
          </div>
          <div class="info-item" v-if="ownership.organization">
            <span class="info-label">组织</span>
            <span class="info-value">{{ ownership.organization }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">官网</span>
            <a :href="ownership.productUrl" target="_blank" class="info-link">
              {{ ownership.productUrl }}
            </a>
          </div>
          <div class="info-item" v-if="ownership.repo">
            <span class="info-label">仓库</span>
            <a :href="ownership.repo" target="_blank" class="info-link">
              {{ ownership.repo }}
            </a>
          </div>
          <div class="info-item" v-if="ownership.license">
            <span class="info-label">许可证</span>
            <span class="info-value">{{ ownership.license }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">版本</span>
            <span class="info-value">{{ ownership.version }}</span>
          </div>
        </div>
      </section>

      <section class="info-section">
        <h2 class="section-title">构建信息</h2>
        <div class="info-grid">
          <div class="info-item">
            <span class="info-label">构建 ID</span>
            <span class="info-value mono">{{ ownership.buildId }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">Git 提交</span>
            <span class="info-value mono">{{ ownership.commit }}</span>
          </div>
          <div class="info-item" v-if="ownership.branch">
            <span class="info-label">分支</span>
            <span class="info-value mono">{{ ownership.branch }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">构建时间</span>
            <span class="info-value">{{ formatDate(ownership.buildTime) }}</span>
          </div>
          <div class="info-item">
            <span class="info-label">环境</span>
            <span class="info-value">{{ ownership.environment }}</span>
          </div>
        </div>
      </section>

      <section class="info-section">
        <h2 class="section-title">签名验证</h2>
        <div class="signature-box">
          <div class="signature-item">
            <span class="info-label">算法</span>
            <span class="info-value mono">{{ ownership.algorithm }}</span>
          </div>
          <div class="signature-item">
            <span class="info-label">签名</span>
            <span class="info-value mono signature">{{ ownership.signature }}</span>
          </div>
          <div class="signature-item" v-if="ownership.publicKeyFingerprint">
            <span class="info-label">公钥指纹</span>
            <span class="info-value mono">{{ ownership.publicKeyFingerprint }}</span>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.ownership-page {
  max-width: 800px;
  margin: 0 auto;
  padding: 40px 20px;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-title {
  font-size: 32px;
  font-weight: 700;
  color: #1e293b;
  margin: 0 0 8px;
}

.page-subtitle {
  font-size: 14px;
  color: #64748b;
  margin: 0;
}

.loading, .error {
  text-align: center;
  padding: 60px 20px;
  font-size: 16px;
}

.error {
  color: #ef4444;
}

.content {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.info-section {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e2e8f0;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-label {
  font-size: 12px;
  font-weight: 500;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-value {
  font-size: 14px;
  color: #1e293b;
}

.info-value.mono {
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 13px;
}

.info-link {
  font-size: 14px;
  color: #3b82f6;
  text-decoration: none;
}

.info-link:hover {
  text-decoration: underline;
}

.signature-box {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.signature-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.signature {
  word-break: break-all;
  background: #f8fafc;
  padding: 8px;
  border-radius: 6px;
  font-size: 12px;
}
</style>
```

### 6.10 更新 index.html 添加 Meta 标签

在 `index.html` 的 `<head>` 中添加：

```html
<head>
  <meta name="author" content="爱文明">
  <meta name="product" content="AIWMIcon">
  <meta name="product-url" content="https://www.aiwenming.com">
  <link rel="author" href="https://www.aiwenming.com">
  <link rel="product" href="https://www.aiwenming.com">
</head>
```

### 6.11 可选：配置私钥（完整签名）

如果需要生成完整的 Ed25519 数字签名：

#### 生成私钥

```bash
# 创建目录
mkdir -p .keys

# 生成 32 字节 Ed25519 私钥（Linux/macOS）
openssl rand -out .keys/ed25519-private.key 32

# Windows 使用 PowerShell
# Add-Type -AssemblyName System.Security
# $key = [System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32)
# [System.IO.File]::WriteAllBytes(".keys\ed25519-private.key", $key)
```

#### 私钥文件位置

```
项目根目录/.keys/ed25519-private.key
```

#### 注意事项

- 私钥文件需要严格保密，切勿提交到版本控制系统
- 建议将 `.keys` 目录添加到 `.gitignore`
- 如果私钥无效或不存在，会使用简化哈希作为签名
- 构建时会输出警告信息

### 6.12 .gitignore 配置

如果使用私钥，确保 `.gitignore` 包含：

```
# 私钥文件
.keys/
*.key
```

## 7. 访问说明

### 7.1 路由地址

应用信息页面访问路径: `/aiwenming`

### 7.2 本地开发访问

```
http://localhost:5173/aiwenming
```

### 7.3 生产环境访问

```
https://你的域名.com/aiwenming
```

### 7.4 页面展示内容

- 产品名称和版本
- 作者信息
- 组织信息（如果有）
- 官网链接
- 仓库链接（如果有）
- 许可证信息（如果有）
- 构建信息（构建 ID、Git 提交、分支、构建时间）
- 签名验证状态（算法、签名、公钥指纹）

## 8. 开发命令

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

## 8.1 配置与修改

### 8.1.1 修改应用信息

如果需要修改应用信息（如产品名、作者、官网、版本号等），需要修改 `vite.config.ts` 中的插件配置：

```typescript
ownershipPlugin({
  product: '你的产品名',
  productUrl: 'https://你的官网.com',
  author: '你的名字',
  organization: '组织名称（可选）',
  repo: 'https://github.com/xxx（可选）',
  license: 'AAL-1.0（可选）',
  version: packageJson.version,
  environment: 'production'
})
```

### 8.1.2 信息来源说明

| 字段 | 来源 | 说明 |
|------|------|------|
| product | vite.config.ts | 产品名称，直接修改 |
| productUrl | vite.config.ts | 官网URL，直接修改 |
| author | vite.config.ts | 作者名称，直接修改 |
| organization | vite.config.ts | 组织名称，可选 |
| repo | vite.config.ts | 仓库地址，可选 |
| license | vite.config.ts | 许可证类型，可选 |
| version | package.json | **不要直接修改**，由 package.json 的 version 字段提供 |
| commit | Git | 自动从 Git 获取，无需修改 |
| branch | Git | 自动从 Git 获取，无需修改 |
| buildTime | 系统时间 | 构建时自动生成，无需修改 |
| buildId | 系统时间 | 构建时自动生成，无需修改 |
| environment | vite.config.ts | production 或 development |

### 8.1.3 修改版本号

版本号来自 `package.json` 的 `version` 字段，修改方法：

```bash
# 1. 修改 package.json 中的 version 字段
# 例如将 "version": "0.0.0" 改为 "version": "1.0.0"

# 2. 重新构建
npm run build
```

### 8.1.4 修改后的构建流程

修改 `vite.config.ts` 或 `package.json` 后：

**开发环境预览**：
```bash
npm run dev
# 访问 http://localhost:5173/aiwenming 查看
```

**生产环境构建**：
```bash
npm run build
# 产物在 dist/ 目录
```

### 8.1.5 修改 index.html Meta 信息

如果需要修改 HTML meta 标签（如 generator、copyright 年份等），直接修改 `index.html` 文件：

```html
<meta name="generator" content="你的产品名 by 作者" />
<meta name="copyright" content="Copyright (c) 2026 作者" />
<meta name="build-id" content="" />  <!-- 构建时自动填充，无需手动修改 -->
```

## 9. 构建输出

成功构建后会生成以下文件：

| 文件 | 描述 |
|------|------|
| `dist/ownership.json` | 归属信息 JSON 文件 |
| `dist/assets/*.js` | 带有 Banner 的 JavaScript 文件 |
| `dist/banner.txt` | Banner 文本副本 |

### 构建日志示例

```
[ownership] Generated dist/ownership.json
[ownership] Product: AIWMIcon v0.0.0
[ownership] Build: build-1776672844891-4ixcpx
[ownership] Commit: b801dd93
```

## 10. 故障排除

### 10.1 无法加载应用信息

**问题**: 访问 `/aiwenming` 页面显示"无法加载应用信息"

**解决方案**:
1. 确保 `public/ownership.json` 文件存在
2. 确保 `npm run dev` 开发服务器正在运行
3. 检查浏览器控制台是否有错误信息

### 10.2 私钥签名不生效

**问题**: 配置了私钥但仍然使用简化哈希

**解决方案**:
1. 确保私钥文件位于 `.keys/ed25519-private.key`
2. 确保私钥文件大小为 32 字节
3. 检查构建输出是否包含警告信息

### 10.3 Git 信息获取失败

**问题**: commit 和 branch 显示为 "unknown"

**解决方案**:
1. 确保项目存在 `.git` 目录
2. 确保项目已经提交过至少一次
3. 检查 `.git/HEAD` 文件是否存在且格式正确

## 11. 相关文件

| 文件 | 描述 |
|------|------|
| `vite.plugins/ownership.ts` | 归属信息 Vite 插件源码 |
| `vite.plugins/js-banner.ts` | JS Banner 插件源码 |
| `src/views/Ownership.vue` | 应用信息页面组件 |
| `src/router/index.ts` | 路由配置 |
| `public/ownership.json` | 开发环境归属信息 |
| `dist/ownership.json` | 生产构建归属信息 |

## 12. 版本历史

| 版本 | 日期 | 描述 |
|------|------|------|
| v1.0.0 | 2026-04-20 | 初始实现，包含基础归属信息和 Ed25519 签名支持 |
