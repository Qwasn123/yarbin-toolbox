# Yarbin工具箱

在线工具集合，纯浏览器本地处理，隐私安全。单个 HTML 文件，零构建。

## 工具列表

| 图片处理 | 二维码 | 开发工具 |
|----------|--------|----------|
| 🗜️ 压缩 | 🎨 二维码设计器 | 🔐 Base64 编解码 |
| ✂️ 裁剪 | | 📝 JSON 格式化 |
| 📐 尺寸调整 | | #️⃣ 哈希计算 |
| 🔄 格式转换 | | 🔢 UUID 生成器 |
| 🔄 旋转翻转 | | 📋 Markdown 预览 |
| 🎨 图片滤镜 | | |
| 💧 水印 | | |

## 部署

1. Fork 或上传到 GitHub
2. Settings → Pages → Source 选 `main` 分支 → Save
3. 等待 1 分钟即可访问

## 技术

- 纯 HTML/CSS/JS，单文件
- 所有图片处理用 Canvas API，数据不离开浏览器
- QR 码生成用 qrcodejs (CDN)
- Markdown 渲染用 marked.js (CDN)
