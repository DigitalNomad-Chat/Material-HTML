/**
 * 资源处理器
 * 负责处理HTML中的图片和其他媒体资源
 */

const fs = require('fs-extra');
const path = require('path');
const fetch = require('node-fetch');
// 条件导入sharp - 如果不可用则跳过图片处理
let sharp = null;
try {
    sharp = require('sharp');
} catch (error) {
    console.warn('[资源处理] Sharp未安装，将跳过图片优化功能');
}
const { v4: uuidv4 } = require('uuid');

class AssetProcessor {
    constructor(tempDir = './temp', uploadsDir = './uploads') {
        this.tempDir = tempDir;
        this.uploadsDir = uploadsDir;
        
        // 确保目录存在
        fs.ensureDirSync(this.tempDir);
        fs.ensureDirSync(this.uploadsDir);
    }

    /**
     * 处理HTML中的所有资源
     * @param {string} html - HTML内容
     * @returns {Promise<Object>} 处理结果
     */
    async processAssets(html) {
        try {
            // 提取所有图片URL
            const imageUrls = this.extractImageUrls(html);
            
            if (imageUrls.length === 0) {
                return {
                    html: html,
                    processedImages: [],
                    errors: []
                };
            }

            console.log(`[资源处理] 发现 ${imageUrls.length} 个图片资源`);

            // 下载和处理图片
            const processedImages = await this.downloadAndProcessImages(imageUrls);
            
            // 更新HTML中的图片引用
            let updatedHtml = html;
            processedImages.forEach(img => {
                if (img.success && img.localPath) {
                    // 将绝对路径转换为相对路径用于HTML
                    const relativePath = path.relative(this.uploadsDir, img.localPath);
                    updatedHtml = updatedHtml.replace(
                        new RegExp(this.escapeRegExp(img.originalUrl), 'g'),
                        relativePath
                    );
                }
            });

            return {
                html: updatedHtml,
                processedImages: processedImages.filter(img => img.success),
                errors: processedImages.filter(img => !img.success).map(img => img.error)
            };

        } catch (error) {
            console.error('[资源处理] 处理资源时发生错误:', error);
            return {
                html: html,
                processedImages: [],
                errors: [error.message]
            };
        }
    }

    /**
     * 提取HTML中的图片URL
     * @param {string} html - HTML内容
     * @returns {Array} 图片URL数组
     */
    extractImageUrls(html) {
        const urls = new Set();
        
        // 提取img标签中的src
        const imgRegex = /<img[^>]+src\s*=\s*["']([^"']+)["'][^>]*>/gi;
        let match;
        while ((match = imgRegex.exec(html)) !== null) {
            urls.add(match[1]);
        }

        // 提取CSS background-image
        const bgImageRegex = /background-image\s*:\s*url\s*\(\s*["']?([^"')]+)["']?\s*\)/gi;
        while ((match = bgImageRegex.exec(html)) !== null) {
            urls.add(match[1]);
        }

        // 过滤有效的URL
        return Array.from(urls).filter(url => 
            url && 
            url.trim() && 
            !url.startsWith('data:') && // 排除base64
            !url.startsWith('#') &&     // 排除锚点
            !url.startsWith('javascript:') // 排除JavaScript
        );
    }

    /**
     * 下载和处理图片
     * @param {Array} imageUrls - 图片URL数组
     * @returns {Promise<Array>} 处理结果数组
     */
    async downloadAndProcessImages(imageUrls) {
        const results = [];
        
        for (const url of imageUrls) {
            try {
                const result = await this.downloadAndProcessSingleImage(url);
                results.push(result);
            } catch (error) {
                console.error(`[资源处理] 处理图片失败 ${url}:`, error.message);
                results.push({
                    originalUrl: url,
                    success: false,
                    error: error.message
                });
            }
        }

        return results;
    }

    /**
     * 下载和处理单个图片
     * @param {string} url - 图片URL
     * @returns {Promise<Object>} 处理结果
     */
    async downloadAndProcessSingleImage(url) {
        // 如果是本地文件，直接复制
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            return this.processLocalImage(url);
        }

        // 下载网络图片
        console.log(`[资源处理] 下载图片: ${url}`);
        
        const response = await fetch(url, {
            timeout: 10000, // 10秒超时
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const buffer = await response.buffer();
        const contentType = response.headers.get('content-type') || '';
        
        // 生成文件名
        const fileExtension = this.getFileExtensionFromUrl(url) || 
                             this.getExtensionFromContentType(contentType) || 
                             'jpg';
        const fileName = `img_${uuidv4()}.${fileExtension}`;
        const localPath = path.join(this.tempDir, fileName);

        // 处理和保存图片
        await this.processImageBuffer(buffer, localPath, fileExtension);

        return {
            originalUrl: url,
            localPath: localPath,
            fileName: fileName,
            success: true
        };
    }

    /**
     * 处理本地图片
     * @param {string} localUrl - 本地图片路径
     * @returns {Promise<Object>} 处理结果
     */
    async processLocalImage(localUrl) {
        try {
            // 尝试不同的路径解析方式
            const possiblePaths = [
                localUrl,
                path.join(process.cwd(), localUrl),
                path.join(this.uploadsDir, localUrl),
                path.join('./static', localUrl)
            ];

            let sourcePath = null;
            for (const testPath of possiblePaths) {
                if (await fs.pathExists(testPath)) {
                    sourcePath = testPath;
                    break;
                }
            }

            if (!sourcePath) {
                throw new Error(`本地文件不存在: ${localUrl}`);
            }

            // 复制到临时目录
            const ext = path.extname(sourcePath) || '.jpg';
            const fileName = `img_${uuidv4()}${ext}`;
            const destPath = path.join(this.tempDir, fileName);
            
            await fs.copy(sourcePath, destPath);

            return {
                originalUrl: localUrl,
                localPath: destPath,
                fileName: fileName,
                success: true
            };

        } catch (error) {
            return {
                originalUrl: localUrl,
                success: false,
                error: error.message
            };
        }
    }

    /**
     * 处理图片缓冲区
     * @param {Buffer} buffer - 图片缓冲区
     * @param {string} outputPath - 输出路径
     * @param {string} format - 图片格式
     */
         async processImageBuffer(buffer, outputPath, format) {
         if (!sharp) {
             // 如果sharp不可用，直接保存原始文件
             await fs.writeFile(outputPath, buffer);
             console.log('[资源处理] Sharp不可用，直接保存原始图片');
             return;
         }

         let processor = sharp(buffer);

         // 根据格式进行优化
         switch (format.toLowerCase()) {
             case 'jpg':
             case 'jpeg':
                 processor = processor.jpeg({ quality: 90, progressive: true });
                 break;
             case 'png':
                 processor = processor.png({ quality: 90, progressive: true });
                 break;
             case 'webp':
                 processor = processor.webp({ quality: 90 });
                 break;
             default:
                 // 默认转换为JPEG
                 processor = processor.jpeg({ quality: 90, progressive: true });
                 break;
         }

         // 限制图片尺寸（避免过大的图片）
         processor = processor.resize(2048, 2048, { 
             fit: 'inside', 
             withoutEnlargement: true 
         });

         await processor.toFile(outputPath);
     }

    /**
     * 从URL获取文件扩展名
     * @param {string} url - URL
     * @returns {string|null} 文件扩展名
     */
    getFileExtensionFromUrl(url) {
        try {
            const pathname = new URL(url).pathname;
            const ext = path.extname(pathname).slice(1).toLowerCase();
            return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(ext) ? ext : null;
        } catch {
            return null;
        }
    }

    /**
     * 从Content-Type获取文件扩展名
     * @param {string} contentType - Content-Type
     * @returns {string|null} 文件扩展名
     */
    getExtensionFromContentType(contentType) {
        const typeMap = {
            'image/jpeg': 'jpg',
            'image/jpg': 'jpg',
            'image/png': 'png',
            'image/gif': 'gif',
            'image/webp': 'webp',
            'image/bmp': 'bmp'
        };
        return typeMap[contentType.toLowerCase()] || null;
    }

    /**
     * 转义正则表达式特殊字符
     * @param {string} string - 要转义的字符串
     * @returns {string} 转义后的字符串
     */
    escapeRegExp(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    /**
     * 清理临时文件
     * @param {Array} filePaths - 要清理的文件路径数组
     */
    async cleanupTempFiles(filePaths = []) {
        for (const filePath of filePaths) {
            try {
                if (await fs.pathExists(filePath)) {
                    await fs.remove(filePath);
                    console.log(`[资源处理] 已清理临时文件: ${filePath}`);
                }
            } catch (error) {
                console.error(`[资源处理] 清理文件失败 ${filePath}:`, error.message);
            }
        }
    }

    /**
     * 清理旧的临时文件（超过1小时的文件）
     */
    async cleanupOldTempFiles() {
        try {
            const files = await fs.readdir(this.tempDir);
            const now = Date.now();
            const oneHour = 60 * 60 * 1000;

            for (const file of files) {
                const filePath = path.join(this.tempDir, file);
                const stats = await fs.stat(filePath);
                
                if (now - stats.mtime.getTime() > oneHour) {
                    await fs.remove(filePath);
                    console.log(`[资源处理] 已清理过期临时文件: ${file}`);
                }
            }
        } catch (error) {
            console.error('[资源处理] 清理过期文件失败:', error.message);
        }
    }
}

module.exports = AssetProcessor;
