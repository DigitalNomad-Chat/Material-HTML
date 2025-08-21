# 📦 Material HTML 导出功能安装指南

## 快速安装（当前使用的方案）

```bash
# 跳过二进制下载的安装方式
export SHARP_IGNORE_GLOBAL_LIBVIPS=1 
export PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true 
npm install
```

**功能状态**：
- ✅ PPTX导出：支持（使用DOM分析方式）
- ⚠️ PDF导出：需要额外配置
- ⚠️ 图片优化：跳过优化，直接使用原图

## 完整功能安装（可选）

如果您需要完整的PDF导出和图片优化功能：

### 方案A：使用国内镜像

```bash
# 配置npm和二进制文件镜像
npm config set registry https://registry.npmmirror.com
npm config set sharp_binary_host https://registry.npmmirror.com/-/binary/sharp
npm config set puppeteer_download_host https://registry.npmmirror.com/-/binary

# 安装
npm install
```

### 方案B：手动下载Chromium

```bash
# 先安装依赖（跳过chromium）
export PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
npm install

# 然后手动配置chromium路径
export PUPPETEER_EXECUTABLE_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
```

### 方案C：使用代理

```bash
# 如果您有代理
npm config set proxy http://127.0.0.1:7890
npm config set https-proxy http://127.0.0.1:7890
npm install
```

## 验证安装

```bash
# 测试基本功能
npm start

# 访问 http://localhost:3000
# 尝试使用导出PPTX功能
```

## 故障排除

1. **Sharp安装失败**
   ```bash
   npm install --no-optional
   # 或者完全跳过：npm uninstall sharp
   ```

2. **Puppeteer下载失败**
   ```bash
   export PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
   npm install puppeteer
   ```

3. **权限问题（macOS）**
   ```bash
   sudo chown -R $(whoami) ~/.npm
   ```

## 功能对比

| 功能 | 快速安装 | 完整安装 |
|------|----------|----------|
| PPTX导出 | ✅ 基础版 | ✅ 完整版 |
| PDF导出 | ❌ 需要浏览器 | ✅ 支持 |
| 图片优化 | ❌ 跳过优化 | ✅ 支持 |
| 页面截图 | ❌ 不支持 | ✅ 支持 |
| 安装速度 | 🚀 极快 | 🐌 较慢 |

推荐先使用快速安装方案测试功能，如果需要完整功能再考虑完整安装。
