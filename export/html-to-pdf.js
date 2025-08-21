/**
 * HTML到PDF转换器
 * 使用Puppeteer将HTML内容转换为PDF文档
 */

// 条件导入puppeteer
let puppeteer = null;
try {
    puppeteer = require('puppeteer');
} catch (error) {
    console.warn('[PDF转换] Puppeteer未正确安装，将使用备选方案');
}
const fs = require('fs-extra');
const path = require('path');

class HTMLtoPDFConverter {
    constructor(options = {}) {
        this.options = {
            format: 'A4',
            margin: {
                top: '1cm',
                right: '1cm',
                bottom: '1cm',
                left: '1cm'
            },
            printBackground: true,
            preferCSSPageSize: false,
            displayHeaderFooter: false,
            ...options
        };
    }

    /**
     * 将HTML转换为PDF
     * @param {string} html - HTML内容
     * @param {string} outputPath - 输出路径
     * @param {Object} customOptions - 自定义选项
     * @returns {Promise<string>} 生成的PDF文件路径
     */
    async convert(html, outputPath, customOptions = {}) {
        console.log('[PDF转换] 开始转换HTML到PDF');
        
        if (!puppeteer) {
            throw new Error('Puppeteer未安装，无法进行PDF转换。请运行: npm install puppeteer');
        }
        
        let browser = null;
        try {
            // 启动浏览器
            browser = await puppeteer.launch({
                headless: 'new',
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-accelerated-2d-canvas',
                    '--no-first-run',
                    '--no-zygote',
                    '--single-process',
                    '--disable-gpu'
                ]
            });

            const page = await browser.newPage();

            // 设置用户代理
            await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');

            // 为PDF优化HTML内容
            const optimizedHtml = this.optimizeHtmlForPdf(html);

            // 设置页面内容
            await page.setContent(optimizedHtml, {
                waitUntil: ['networkidle0', 'domcontentloaded'],
                timeout: 30000
            });

            // 等待所有图片加载完成
            await this.waitForImages(page);

            // 合并选项
            const pdfOptions = {
                ...this.options,
                ...customOptions,
                path: outputPath
            };

            // 生成PDF
            console.log('[PDF转换] 正在生成PDF文件...');
            await page.pdf(pdfOptions);

            console.log(`[PDF转换] PDF文件已生成: ${outputPath}`);
            return outputPath;

        } catch (error) {
            console.error('[PDF转换] 转换失败:', error);
            throw error;
        } finally {
            if (browser) {
                await browser.close();
            }
        }
    }

    /**
     * 为PDF转换优化HTML内容
     * @param {string} html - 原始HTML
     * @returns {string} 优化后的HTML
     */
    optimizeHtmlForPdf(html) {
        // 添加PDF专用的CSS样式
        const pdfStyles = `
            <style>
                /* PDF优化样式 */
                @media print {
                    body {
                        -webkit-print-color-adjust: exact !important;
                        color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    
                    /* 避免页面分割时破坏元素 */
                    h1, h2, h3, h4, h5, h6 {
                        page-break-after: avoid;
                        page-break-inside: avoid;
                    }
                    
                    p, div {
                        page-break-inside: avoid;
                        orphans: 3;
                        widows: 3;
                    }
                    
                    img {
                        page-break-inside: avoid;
                        max-width: 100% !important;
                        height: auto !important;
                    }
                    
                    table {
                        page-break-inside: avoid;
                    }
                    
                    /* 确保链接在PDF中可见 */
                    a {
                        color: #0066cc !important;
                        text-decoration: underline !important;
                    }
                    
                    /* 移除可能导致问题的样式 */
                    * {
                        box-shadow: none !important;
                        text-shadow: none !important;
                    }
                }
                
                /* 通用优化 */
                body {
                    margin: 0;
                    padding: 20px;
                    font-size: 14px;
                    line-height: 1.6;
                    color: #333;
                }
                
                /* 确保图片在PDF中正确显示 */
                img {
                    max-width: 100%;
                    height: auto;
                    display: block;
                    margin: 10px auto;
                }
                
                /* 改善表格显示 */
                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin: 20px 0;
                }
                
                table th,
                table td {
                    padding: 8px;
                    border: 1px solid #ddd;
                    text-align: left;
                }
                
                table th {
                    background-color: #f5f5f5;
                    font-weight: bold;
                }
                
                /* 改善代码块显示 */
                pre, code {
                    background-color: #f8f8f8;
                    border: 1px solid #e1e1e1;
                    border-radius: 4px;
                    padding: 10px;
                    font-family: 'Courier New', monospace;
                    font-size: 12px;
                    overflow-x: auto;
                }
                
                /* 标题样式 */
                h1, h2, h3, h4, h5, h6 {
                    margin-top: 30px;
                    margin-bottom: 15px;
                    font-weight: bold;
                    line-height: 1.2;
                }
                
                h1 { font-size: 28px; color: #2c3e50; }
                h2 { font-size: 24px; color: #34495e; }
                h3 { font-size: 20px; color: #7f8c8d; }
                h4 { font-size: 18px; }
                h5 { font-size: 16px; }
                h6 { font-size: 14px; }
                
                /* 段落和列表 */
                p {
                    margin: 15px 0;
                    text-align: justify;
                }
                
                ul, ol {
                    margin: 15px 0;
                    padding-left: 30px;
                }
                
                li {
                    margin: 5px 0;
                }
                
                /* 引用样式 */
                blockquote {
                    margin: 20px 0;
                    padding: 15px 20px;
                    border-left: 4px solid #3498db;
                    background-color: #f8f9fa;
                    font-style: italic;
                }
            </style>
        `;

        // 检查是否已经有完整的HTML结构
        if (html.includes('<!DOCTYPE html>') || html.includes('<html')) {
            // 在head标签中插入PDF样式
            if (html.includes('</head>')) {
                return html.replace('</head>', `${pdfStyles}</head>`);
            } else {
                // 如果没有head标签，在html标签后添加
                return html.replace('<html>', `<html><head>${pdfStyles}</head>`);
            }
        } else {
            // 如果只是HTML片段，包装成完整文档
            return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>PDF导出文档</title>
    ${pdfStyles}
</head>
<body>
    ${html}
</body>
</html>`;
        }
    }

    /**
     * 等待页面中的所有图片加载完成
     * @param {Object} page - Puppeteer页面对象
     */
    async waitForImages(page) {
        try {
            await page.evaluate(async () => {
                const images = Array.from(document.querySelectorAll('img'));
                
                await Promise.all(images.map(img => {
                    if (img.complete) return Promise.resolve();
                    
                    return new Promise((resolve, reject) => {
                        img.addEventListener('load', resolve);
                        img.addEventListener('error', resolve); // 即使错误也继续
                        
                        // 超时处理
                        setTimeout(resolve, 5000);
                    });
                }));
            });
            
            console.log('[PDF转换] 所有图片加载完成');
        } catch (error) {
            console.warn('[PDF转换] 等待图片加载时出现警告:', error.message);
        }
    }

    /**
     * 获取预定义的PDF选项模板
     * @param {string} templateName - 模板名称
     * @returns {Object} PDF选项
     */
    getTemplate(templateName) {
        const templates = {
            // A4纵向，标准页边距
            'standard': {
                format: 'A4',
                margin: {
                    top: '2cm',
                    right: '2cm',
                    bottom: '2cm',
                    left: '2cm'
                },
                printBackground: true
            },

            // A4纵向，窄页边距
            'compact': {
                format: 'A4',
                margin: {
                    top: '1cm',
                    right: '1cm',
                    bottom: '1cm',
                    left: '1cm'
                },
                printBackground: true
            },

            // A4横向
            'landscape': {
                format: 'A4',
                landscape: true,
                margin: {
                    top: '1.5cm',
                    right: '1.5cm',
                    bottom: '1.5cm',
                    left: '1.5cm'
                },
                printBackground: true
            },

            // Letter格式
            'letter': {
                format: 'Letter',
                margin: {
                    top: '1in',
                    right: '1in',
                    bottom: '1in',
                    left: '1in'
                },
                printBackground: true
            },

            // 带页眉页脚
            'with-header-footer': {
                format: 'A4',
                margin: {
                    top: '3cm',
                    right: '2cm',
                    bottom: '3cm',
                    left: '2cm'
                },
                printBackground: true,
                displayHeaderFooter: true,
                headerTemplate: `
                    <div style="font-size: 10px; margin: 0 auto; color: #666; width: 100%; text-align: center;">
                        <span>文档导出 - 第 <span class="pageNumber"></span> 页 / 共 <span class="totalPages"></span> 页</span>
                    </div>
                `,
                footerTemplate: `
                    <div style="font-size: 10px; margin: 0 auto; color: #666; width: 100%; text-align: center;">
                        <span>导出时间: ${new Date().toLocaleString('zh-CN')}</span>
                    </div>
                `
            }
        };

        return templates[templateName] || templates['standard'];
    }

    /**
     * 转换为PDF并返回Buffer（用于直接下载）
     * @param {string} html - HTML内容
     * @param {Object} customOptions - 自定义选项
     * @returns {Promise<Buffer>} PDF缓冲区
     */
    async convertToBuffer(html, customOptions = {}) {
        console.log('[PDF转换] 开始转换HTML到PDF Buffer');
        
        let browser = null;
        try {
            browser = await puppeteer.launch({
                headless: 'new',
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage'
                ]
            });

            const page = await browser.newPage();
            
            const optimizedHtml = this.optimizeHtmlForPdf(html);
            
            await page.setContent(optimizedHtml, {
                waitUntil: ['networkidle0', 'domcontentloaded'],
                timeout: 30000
            });

            await this.waitForImages(page);

            const pdfOptions = {
                ...this.options,
                ...customOptions
                // 注意：不包含path选项，这样会返回Buffer
            };

            const pdfBuffer = await page.pdf(pdfOptions);
            
            console.log('[PDF转换] PDF Buffer生成完成');
            return pdfBuffer;

        } catch (error) {
            console.error('[PDF转换] 转换失败:', error);
            throw error;
        } finally {
            if (browser) {
                await browser.close();
            }
        }
    }

    /**
     * 验证和优化PDF选项
     * @param {Object} options - 原始选项
     * @returns {Object} 优化后的选项
     */
    validateAndOptimizeOptions(options) {
        const validFormats = ['Letter', 'Legal', 'Tabloid', 'Ledger', 'A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6'];
        
        const optimized = { ...options };

        // 验证格式
        if (optimized.format && !validFormats.includes(optimized.format)) {
            console.warn(`[PDF转换] 无效的页面格式: ${optimized.format}，使用默认格式 A4`);
            optimized.format = 'A4';
        }

        // 验证页边距
        if (optimized.margin) {
            const validUnits = ['in', 'cm', 'mm', 'px'];
            Object.keys(optimized.margin).forEach(key => {
                const value = optimized.margin[key];
                if (typeof value === 'string' && !validUnits.some(unit => value.endsWith(unit))) {
                    console.warn(`[PDF转换] 无效的页边距单位: ${value}，使用默认值`);
                    optimized.margin[key] = '1cm';
                }
            });
        }

        return optimized;
    }
}

module.exports = HTMLtoPDFConverter;
