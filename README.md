# AIWMIcon

纯前端、本地运行的图片转 ICO 图标工具：图片全程在浏览器内处理、不上传服务器，支持裁剪、圆角拖拽与 16–256 像素多尺寸图标导出。作者：爱文明，官网 https://www.aiwenming.com。

> 在线体验：https://iday99.github.io/AWMIcon/

## 功能特性

- 支持拖拽或点击上传 PNG 图片
- 多种尺寸可选：16×16 到 256×256
- 完整保留 PNG 透明背景
- 前端处理，无需上传服务器
- 生成的 ICO 文件包含所有选中尺寸

## 运行界面

AIWMIcon 的主界面在浏览器中本地运行：上传图片后可在裁剪框内直接拖拽四角圆角手柄调整圆角，按 1:1、4:3、16:9 或自定义比例裁剪，勾选输出尺寸后一键导出包含多种尺寸的 Windows ICO 图标文件。整个过程不上传图片。

![AIWMIcon 主界面：上传图片、裁剪、圆角拖拽与多尺寸 ICO 导出](./screenshots/main-interface.png)

> 图 1：主界面运行效果。示例图片在浏览器本地处理后，导出为包含 32、48、256 像素的 ICO 文件。

"关于"页面展示产品定位、关键事实与常见问题，帮助用户和生成式搜索引擎了解工具的用途、隐私模式与许可协议。

![AIWMIcon 关于页面：产品介绍与常见问题 FAQ](./screenshots/about-page.png)

> 图 2：关于页面展示产品简介、关键事实与 7 条常见问题。

## 技术栈

- Vue 3
- TypeScript
- Vite

## 开发

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build
```

## 许可协议

本项目采用 **爱文明署名许可协议 1.0（AAL-1.0）**，详见 [LICENSE](./LICENSE)。

允许自由使用、修改、分发乃至商用，但必须保留作者署名和官网链接：

- 作者：爱文明（iday）
- 官网：https://www.aiwenming.com
- 以网站或 Web 应用形式提供时，需在用户可见界面保留指向官网的署名链接

## 文档

- [需求文档](./doc/requirements.md)
- [开发文档](./doc/development.md)
