import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { ownershipPlugin } from './vite.plugins/ownership'
import { jsBannerPlugin } from './vite.plugins/js-banner'
import { readFileSync, writeFileSync } from 'fs'
import { resolve } from 'path'

const packageJson = JSON.parse(readFileSync('./package.json', 'utf-8'))

function getGitCommit(): string {
  try {
    const head = readFileSync('./.git/HEAD', 'utf-8').trim()
    if (head.startsWith('ref: ')) {
      const ref = head.slice(5)
      const commitPath = `./.git/${ref}`
      return readFileSync(commitPath, 'utf-8').trim().slice(0, 8)
    }
    return head.slice(0, 8)
  } catch {
    return 'unknown'
  }
}

const buildId = `build-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`
const commit = getGitCommit()

function indexHtmlPlugin() {
  return {
    name: 'vite-plugin-index-html',
    closeBundle() {
      const distDir = resolve(process.cwd(), 'dist')
      const indexPath = resolve(distDir, 'index.html')
      let content = readFileSync(indexPath, 'utf-8')
      content = content.replace(
        '<meta name="build-id" content="" />',
        `<meta name="build-id" content="${buildId}" />`
      )

      // 把 ownership.json 内联为全局脚本：file:// 直开时 fetch 本地 JSON 会被 CORS 拦截，
      // 但内联 <script> 不受限，保证 /aiwenming 页面在纯静态直开时也能显示归属信息
      const ownershipPath = resolve(distDir, 'ownership.json')
      try {
        const ownershipJson = readFileSync(ownershipPath, 'utf-8')
        content = content.replace(
          '<div id="app"></div>',
          `<script>window.__OWNERSHIP_DATA__ = ${ownershipJson};</script>\n    <div id="app"></div>`
        )
      } catch {
        // ownership.json 未生成时跳过内联
      }

      // 内联所有 CSS 与 JS 到 index.html，并把 module 脚本改为普通脚本。
      // file:// 直开时浏览器会用 CORS 规则拦截跨文件的 module / crossorigin 资源，
      // 全部内联后页面自包含，双击即可打开。
      const assetsDir = resolve(distDir, 'assets')

      // 内联 CSS：<link rel="stylesheet" ... href="./assets/x.css">
      content = content.replace(
        /<link[^>]*rel="stylesheet"[^>]*href="\.\/assets\/([^"]+\.css)"[^>]*>/g,
        (_m, name: string) => `<style>\n${readFileSync(resolve(assetsDir, name), 'utf-8')}\n</style>`
      )
      // 移除 modulepreload（内联后不再需要，且 file:// 下会触发 CORS）
      content = content.replace(/<link[^>]*rel="modulepreload"[^>]*>/g, '')

      // 内联入口 JS 模块（合并后只有一个）：<script type="module" ... src="./assets/x.js"></script>
      // 保留 type="module"（代码含 import.meta，普通 script 会语法错误）；
      // 内联的 module script 在 file:// 下无需跨文件请求，不受 CORS 限制。
      content = content.replace(
        /<script[^>]*type="module"[^>]*src="\.\/assets\/([^"]+\.js)"[^>]*><\/script>/g,
        (_m, name: string) => `<script type="module">\n${readFileSync(resolve(assetsDir, name), 'utf-8')}\n</script>`
      )

      writeFileSync(indexPath, content)

      // 随构建产物分发协议全文，确保拿到 dist 的人能看到署名要求
      writeFileSync(resolve(distDir, 'LICENSE'), readFileSync(resolve(process.cwd(), 'LICENSE')))
    }
  }
}

export default defineConfig({
  // 相对路径基础：使 dist/index.html 可直接以 file:// 双击打开
  base: './',
  plugins: [
    vue(),
    ownershipPlugin({
      product: 'AIWMIcon',
      productUrl: 'https://www.aiwenming.com',
      author: '爱文明',
      license: 'AAL-1.0 (爱文明署名许可协议 1.0)',
      version: packageJson.version,
      environment: 'production',
      buildId,
      commit
    }),
    jsBannerPlugin({
      product: 'AIWMIcon',
      productUrl: 'https://www.aiwenming.com',
      author: '爱文明',
      version: packageJson.version,
      buildId,
      commit
    }),
    indexHtmlPlugin()
  ],
  server: {
    allowedHosts: ['.monkeycode-ai.online']
  },
  build: {
    rollupOptions: {
      output: {
        // 合并所有动态导入到单包，避免 file:// 下模块间请求被 CORS 拦截
        inlineDynamicImports: true,
        banner: `/*!
 * AIWMIcon
 * Product URL: https://www.aiwenming.com
 * Author: 爱文明
 * License: AAL-1.0 (爱文明署名许可协议 1.0) - https://www.aiwenming.com
 * Version: ${packageJson.version}
 * Build: ${buildId}
 * Commit: ${commit}
 */
`
      }
    }
  }
})
