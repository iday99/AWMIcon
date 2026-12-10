import { readdirSync, readFileSync, writeFileSync } from 'fs'
import { resolve } from 'path'

export function jsBannerPlugin(options: {
  product: string
  productUrl: string
  author: string
  version: string
  buildId: string
  commit: string
}) {
  const banner = `/*!
 * ${options.product}
 *
 * Product URL: ${options.productUrl}
 * Author: ${options.author}
 * Version: ${options.version}
 * Build: ${options.buildId}
 * Commit: ${options.commit}
 *
 * Copyright (c) ${new Date().getFullYear()} ${options.author}
 * License: AAL-1.0 (爱文明署名许可协议 1.0)
 * 保留作者署名及官网链接，详见 LICENSE 文件
 */
`

  return {
    name: 'vite-plugin-js-banner',

    closeBundle() {
      const assetsDir = resolve(process.cwd(), 'dist', 'assets')
      let files: string[] = []
      try {
        files = readdirSync(assetsDir).filter(f => f.endsWith('.js'))
      } catch {
        return
      }
      for (const file of files) {
        const path = resolve(assetsDir, file)
        let code = readFileSync(path, 'utf-8')
        if (code.startsWith('/*!')) continue
        writeFileSync(path, banner + code)
      }
      console.log(`[js-banner] Injected license banner into ${files.length} JS files`)
    }
  }
}
