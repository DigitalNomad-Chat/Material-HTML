/**
 * HTML到PPTX转换器
 * 将HTML内容直接转换为PowerPoint演示文稿
 */

const PptxGenJS = require('pptxgenjs');
// 条件导入puppeteer
let puppeteer = null;
try {
    puppeteer = require('puppeteer');
} catch (error) {
    console.warn('[PPTX转换] Puppeteer未正确安装，将使用备选方案');
}
const fs = require('fs-extra');
const path = require('path');
const { JSDOM } = require('jsdom');

class HTMLtoPPTXConverter {
    constructor(options = {}) {
        this.options = {
            slideWidth: 10,      // 幻灯片宽度（英寸）
            slideHeight: 7.5,    // 幻灯片高度（英寸）
            margin: 0.5,         // 页边距（英寸）
            fontSize: 18,        // 默认字体大小
            fontFace: 'Arial',   // 默认字体
            maxContentHeight: 6.5, // 最大内容高度（英寸）
            ...options
        };
    }

    /**
     * 将HTML转换为PPTX
     * @param {string} html - HTML内容
     * @param {string} outputPath - 输出路径
     * @returns {Promise<string>} 生成的PPTX文件路径
     */
    async convert(html, outputPath) {
        console.log('[PPTX转换] 开始转换HTML到PPTX');
        
        let browser = null;
        try {
            if (!puppeteer) {
                console.warn('[PPTX转换] Puppeteer不可用，使用DOM分析方式');
                return this.createPPTXFromDOM(html, outputPath);
            }

            try {
                // 启动浏览器进行内容分析
                browser = await puppeteer.launch({
                    headless: 'new',
                    args: ['--no-sandbox', '--disable-setuid-sandbox']
                });
            } catch (browserError) {
                console.warn('[PPTX转换] 无法启动浏览器，回退到DOM分析方式:', browserError.message);
                return this.createPPTXFromDOM(html, outputPath);
            }

            // 分析HTML内容并分页
            const pages = await this.analyzeAndPaginateContent(html, browser);
            console.log(`[PPTX转换] 内容分析完成，共 ${pages.length} 页`);

            // 创建PPTX演示文稿
            const pptx = await this.createPresentationFromPages(pages);

            // 保存文件
            await pptx.writeFile({ fileName: outputPath });
            console.log(`[PPTX转换] PPTX文件已生成: ${outputPath}`);

            return outputPath;

        } catch (error) {
            console.error('[PPTX转换] 转换失败:', error);
            throw error;
        } finally {
            if (browser) {
                await browser.close();
            }
        }
    }

    /**
     * 使用DOM分析方式创建PPTX（Puppeteer不可用时的备选方案）
     * @param {string} html - HTML内容
     * @param {string} outputPath - 输出路径
     * @returns {Promise<string>} 生成的PPTX文件路径
     */
    async createPPTXFromDOM(html, outputPath) {
        console.log('[PPTX转换] 使用DOM分析方式创建PPTX');
        
        try {
            const pres = new PptxGenJS();
            pres.defineLayout({ name: 'A4', width: 10, height: 7.5 });
            pres.layout = 'A4';

            // 使用JSDOM解析HTML
            const dom = new JSDOM(html);
            const document = dom.window.document;
            
            // 提取标题
            const title = document.querySelector('title')?.textContent || 
                          document.querySelector('h1')?.textContent || 
                          '转换的演示文稿';
            
            // 提取主要内容块
            const contentBlocks = this.extractContentBlocksFromDOM(document);
            
            if (contentBlocks.length === 0) {
                // 如果没有找到内容块，创建一个包含全部内容的页面
                const slide = pres.addSlide();
                slide.addText(title, {
                    x: 0.5, y: 0.5, w: 9, h: 1,
                    fontSize: 24, bold: true, color: '363636'
                });
                
                const bodyText = document.body?.textContent?.substring(0, 500) || '无内容';
                slide.addText(bodyText, {
                    x: 0.5, y: 2, w: 9, h: 5,
                    fontSize: 16, color: '666666'
                });
            } else {
                // 为每个内容块创建一个页面
                contentBlocks.forEach((block, index) => {
                    const slide = pres.addSlide();
                    
                    if (block.title) {
                        slide.addText(block.title, {
                            x: 0.5, y: 0.5, w: 9, h: 1,
                            fontSize: 20, bold: true, color: '363636'
                        });
                    }
                    
                    if (block.content) {
                        slide.addText(block.content, {
                            x: 0.5, y: block.title ? 1.8 : 0.5, 
                            w: 9, h: block.title ? 5.2 : 6.5,
                            fontSize: 14, color: '666666'
                        });
                    }
                });
            }

            // 保存PPTX文件
            await pres.writeFile({ fileName: outputPath });
            console.log(`[PPTX转换] DOM方式转换完成: ${outputPath}`);
            
            return outputPath;
            
        } catch (error) {
            console.error('[PPTX转换] DOM方式转换失败:', error);
            throw error;
        }
    }

    /**
     * 从DOM中提取内容块
     * @param {Document} document - DOM文档
     * @returns {Array} 内容块数组
     */
    extractContentBlocksFromDOM(document) {
        const blocks = [];
        
        // 尝试按标题分块
        const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
        
        if (headings.length > 0) {
            headings.forEach(heading => {
                const title = heading.textContent?.trim();
                let content = '';
                
                // 收集标题后的内容，直到下一个标题
                let nextElement = heading.nextElementSibling;
                while (nextElement && !nextElement.matches('h1, h2, h3, h4, h5, h6')) {
                    content += nextElement.textContent + '\\n';
                    nextElement = nextElement.nextElementSibling;
                }
                
                if (title || content.trim()) {
                    blocks.push({
                        title: title,
                        content: content.trim().substring(0, 800) // 限制长度
                    });
                }
            });
        } else {
            // 如果没有标题，尝试按段落分块
            const paragraphs = document.querySelectorAll('p, div');
            let currentBlock = { title: '', content: '' };
            let contentLength = 0;
            
            paragraphs.forEach(p => {
                const text = p.textContent?.trim();
                if (text && contentLength < 600) {
                    currentBlock.content += text + '\\n';
                    contentLength += text.length;
                } else if (text && contentLength >= 600) {
                    blocks.push(currentBlock);
                    currentBlock = { title: '', content: text + '\\n' };
                    contentLength = text.length;
                }
            });
            
            if (currentBlock.content.trim()) {
                blocks.push(currentBlock);
            }
        }
        
        return blocks;
    }

    /**
     * 分析HTML内容并进行分页
     * @param {string} html - HTML内容
     * @param {Object} browser - Puppeteer浏览器实例
     * @returns {Promise<Array>} 分页结果
     */
    async analyzeAndPaginateContent(html, browser) {
        const page = await browser.newPage();
        
        try {
            // 设置页面尺寸（转换为像素，假设96 DPI）
            const width = Math.round(this.options.slideWidth * 96);
            const height = Math.round(this.options.slideHeight * 96);
            
            await page.setViewport({ width, height });
            await page.setContent(html, { waitUntil: 'networkidle0' });

            // 获取页面内容信息
            const contentInfo = await page.evaluate(() => {
                const body = document.body;
                const elements = [];

                // 获取所有可见元素
                const allElements = body.querySelectorAll('*');
                
                allElements.forEach(el => {
                    const rect = el.getBoundingClientRect();
                    const style = window.getComputedStyle(el);
                    
                    // 只处理有实际内容的元素
                    if (rect.width > 0 && rect.height > 0 && 
                        (el.textContent.trim() || el.tagName === 'IMG')) {
                        
                        elements.push({
                            tagName: el.tagName.toLowerCase(),
                            text: el.textContent.trim(),
                            src: el.src || null,
                            rect: {
                                x: rect.x,
                                y: rect.y,
                                width: rect.width,
                                height: rect.height
                            },
                            styles: {
                                fontSize: style.fontSize,
                                fontFamily: style.fontFamily,
                                fontWeight: style.fontWeight,
                                color: style.color,
                                backgroundColor: style.backgroundColor,
                                textAlign: style.textAlign,
                                display: style.display,
                                position: style.position
                            }
                        });
                    }
                });

                return {
                    elements,
                    totalHeight: Math.max(
                        body.scrollHeight,
                        body.offsetHeight,
                        document.documentElement.clientHeight,
                        document.documentElement.scrollHeight,
                        document.documentElement.offsetHeight
                    )
                };
            });

            // 分页逻辑
            return this.paginateElements(contentInfo, height);

        } finally {
            await page.close();
        }
    }

    /**
     * 将元素按页面分组
     * @param {Object} contentInfo - 内容信息
     * @param {number} pageHeight - 页面高度（像素）
     * @returns {Array} 分页结果
     */
    paginateElements(contentInfo, pageHeight) {
        const { elements, totalHeight } = contentInfo;
        const pages = [];
        
        // 计算内容区域高度（减去页边距）
        const contentHeight = pageHeight - (this.options.margin * 96 * 2);
        const pageCount = Math.ceil(totalHeight / contentHeight);

        for (let pageIndex = 0; pageIndex < pageCount; pageIndex++) {
            const pageStartY = pageIndex * contentHeight;
            const pageEndY = pageStartY + contentHeight;

            const pageElements = elements.filter(element => {
                const elementTop = element.rect.y;
                const elementBottom = elementTop + element.rect.height;
                
                // 元素与当前页面有重叠
                return elementBottom > pageStartY && elementTop < pageEndY;
            }).map(element => {
                // 调整元素位置相对于当前页面
                return {
                    ...element,
                    rect: {
                        ...element.rect,
                        y: element.rect.y - pageStartY
                    }
                };
            });

            if (pageElements.length > 0) {
                pages.push({
                    index: pageIndex,
                    elements: pageElements
                });
            }
        }

        return pages.length > 0 ? pages : [{ index: 0, elements: [] }];
    }

    /**
     * 从分页内容创建PPTX演示文稿
     * @param {Array} pages - 分页内容
     * @returns {Promise<Object>} PPTX对象
     */
    async createPresentationFromPages(pages) {
        const pptx = new PptxGenJS();

        // 设置演示文稿属性
        pptx.defineLayout({
            name: 'LAYOUT_16x9',
            width: this.options.slideWidth,
            height: this.options.slideHeight
        });
        pptx.layout = 'LAYOUT_16x9';

        // 为每一页创建幻灯片
        for (const pageData of pages) {
            await this.createSlideFromPage(pptx, pageData);
        }

        return pptx;
    }

    /**
     * 从页面数据创建幻灯片
     * @param {Object} pptx - PPTX对象
     * @param {Object} pageData - 页面数据
     */
    async createSlideFromPage(pptx, pageData) {
        const slide = pptx.addSlide();
        
        // 设置白色背景
        slide.background = { color: 'FFFFFF' };

        // 按层级排序元素（确保正确的显示顺序）
        const sortedElements = pageData.elements.sort((a, b) => {
            // 先按Y坐标排序，再按X坐标排序
            if (Math.abs(a.rect.y - b.rect.y) < 10) {
                return a.rect.x - b.rect.x;
            }
            return a.rect.y - b.rect.y;
        });

        for (const element of sortedElements) {
            await this.addElementToSlide(slide, element);
        }
    }

    /**
     * 向幻灯片添加元素
     * @param {Object} slide - 幻灯片对象
     * @param {Object} element - 元素数据
     */
    async addElementToSlide(slide, element) {
        try {
            // 转换坐标（像素到英寸，96 DPI）
            const x = element.rect.x / 96;
            const y = element.rect.y / 96;
            const width = element.rect.width / 96;
            const height = element.rect.height / 96;

            // 确保元素在幻灯片范围内
            if (x < 0 || y < 0 || x >= this.options.slideWidth || y >= this.options.slideHeight) {
                return;
            }

            switch (element.tagName) {
                case 'img':
                    await this.addImageElement(slide, element, { x, y, width, height });
                    break;
                
                case 'h1':
                case 'h2':
                case 'h3':
                case 'h4':
                case 'h5':
                case 'h6':
                    this.addHeadingElement(slide, element, { x, y, width, height });
                    break;
                
                case 'p':
                case 'div':
                case 'span':
                default:
                    if (element.text) {
                        this.addTextElement(slide, element, { x, y, width, height });
                    }
                    break;
            }
        } catch (error) {
            console.warn(`[PPTX转换] 添加元素失败 (${element.tagName}):`, error.message);
        }
    }

    /**
     * 添加图片元素
     * @param {Object} slide - 幻灯片对象
     * @param {Object} element - 元素数据
     * @param {Object} position - 位置信息
     */
    async addImageElement(slide, element, position) {
        if (!element.src || element.src.startsWith('data:')) {
            return; // 跳过base64图片
        }

        try {
            slide.addImage({
                path: element.src,
                x: position.x,
                y: position.y,
                w: position.width,
                h: position.height,
                sizing: { type: 'contain', w: position.width, h: position.height }
            });
        } catch (error) {
            console.warn(`[PPTX转换] 添加图片失败: ${element.src}`, error.message);
        }
    }

    /**
     * 添加标题元素
     * @param {Object} slide - 幻灯片对象
     * @param {Object} element - 元素数据
     * @param {Object} position - 位置信息
     */
    addHeadingElement(slide, element, position) {
        const headingLevel = parseInt(element.tagName.substring(1));
        const fontSize = Math.max(14, this.options.fontSize + (6 - headingLevel) * 4);

        const textOptions = {
            x: position.x,
            y: position.y,
            w: position.width,
            h: Math.max(0.5, position.height),
            fontSize: fontSize,
            bold: true,
            color: this.convertColor(element.styles.color),
            fontFace: this.convertFontFamily(element.styles.fontFamily),
            align: this.convertTextAlign(element.styles.textAlign),
            valign: 'top'
        };

        slide.addText(element.text, textOptions);
    }

    /**
     * 添加文本元素
     * @param {Object} slide - 幻灯片对象
     * @param {Object} element - 元素数据
     * @param {Object} position - 位置信息
     */
    addTextElement(slide, element, position) {
        const fontSize = this.convertFontSize(element.styles.fontSize);
        
        const textOptions = {
            x: position.x,
            y: position.y,
            w: position.width,
            h: Math.max(0.3, position.height),
            fontSize: fontSize,
            color: this.convertColor(element.styles.color),
            fontFace: this.convertFontFamily(element.styles.fontFamily),
            align: this.convertTextAlign(element.styles.textAlign),
            valign: 'top',
            bold: element.styles.fontWeight === 'bold' || parseInt(element.styles.fontWeight) >= 600
        };

        // 处理背景色
        const bgColor = this.convertColor(element.styles.backgroundColor);
        if (bgColor !== 'FFFFFF') {
            textOptions.fill = { color: bgColor };
        }

        slide.addText(element.text, textOptions);
    }

    /**
     * 转换颜色格式
     * @param {string} cssColor - CSS颜色值
     * @returns {string} PPTX颜色值
     */
    convertColor(cssColor) {
        if (!cssColor || cssColor === 'transparent' || cssColor === 'rgba(0, 0, 0, 0)') {
            return 'FFFFFF';
        }

        // RGB或RGBA格式
        const rgbMatch = cssColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
        if (rgbMatch) {
            const r = parseInt(rgbMatch[1]).toString(16).padStart(2, '0');
            const g = parseInt(rgbMatch[2]).toString(16).padStart(2, '0');
            const b = parseInt(rgbMatch[3]).toString(16).padStart(2, '0');
            return `${r}${g}${b}`.toUpperCase();
        }

        // 十六进制格式
        if (cssColor.startsWith('#')) {
            return cssColor.substring(1).toUpperCase();
        }

        // 预定义颜色
        const colorMap = {
            'black': '000000',
            'white': 'FFFFFF',
            'red': 'FF0000',
            'green': '008000',
            'blue': '0000FF',
            'yellow': 'FFFF00',
            'cyan': '00FFFF',
            'magenta': 'FF00FF'
        };

        return colorMap[cssColor.toLowerCase()] || '000000';
    }

    /**
     * 转换字体大小
     * @param {string} cssFontSize - CSS字体大小
     * @returns {number} PPTX字体大小（磅）
     */
    convertFontSize(cssFontSize) {
        if (!cssFontSize) return this.options.fontSize;

        // 像素单位
        if (cssFontSize.endsWith('px')) {
            const px = parseFloat(cssFontSize);
            return Math.round(px * 0.75); // 像素到磅的近似转换
        }

        // 磅单位
        if (cssFontSize.endsWith('pt')) {
            return parseFloat(cssFontSize);
        }

        // em单位（假设基础字体为16px）
        if (cssFontSize.endsWith('em')) {
            const em = parseFloat(cssFontSize);
            return Math.round(em * 16 * 0.75);
        }

        // 百分比
        if (cssFontSize.endsWith('%')) {
            const percent = parseFloat(cssFontSize);
            return Math.round((percent / 100) * this.options.fontSize);
        }

        return this.options.fontSize;
    }

    /**
     * 转换字体族
     * @param {string} cssFontFamily - CSS字体族
     * @returns {string} PPTX字体名称
     */
    convertFontFamily(cssFontFamily) {
        if (!cssFontFamily) return this.options.fontFace;

        // 提取第一个字体名称
        const firstFont = cssFontFamily.split(',')[0].trim().replace(/['"]/g, '');
        
        // 常见字体映射
        const fontMap = {
            'arial': 'Arial',
            'helvetica': 'Arial',
            'times': 'Times New Roman',
            'courier': 'Courier New',
            'georgia': 'Georgia',
            'verdana': 'Verdana',
            'trebuchet': 'Trebuchet MS',
            'impact': 'Impact',
            'comic sans ms': 'Comic Sans MS',
            'lucida': 'Lucida Console'
        };

        const lowerFont = firstFont.toLowerCase();
        return fontMap[lowerFont] || firstFont || this.options.fontFace;
    }

    /**
     * 转换文本对齐方式
     * @param {string} cssTextAlign - CSS文本对齐
     * @returns {string} PPTX对齐方式
     */
    convertTextAlign(cssTextAlign) {
        const alignMap = {
            'left': 'left',
            'center': 'center',
            'right': 'right',
            'justify': 'justify'
        };
        return alignMap[cssTextAlign] || 'left';
    }
}

module.exports = HTMLtoPPTXConverter;
