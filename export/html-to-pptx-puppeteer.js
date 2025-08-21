const PptxGenJS = require('pptxgenjs');

/**
 * 基于Puppeteer的精确HTML样式转PPTX转换器
 * 参考Presenton项目实现，保持原始HTML样式
 */
class PuppeteerHTMLtoPPTXConverter {
    constructor() {
        this.pptx = null;
        this.slideWidth = 1280;
        this.slideHeight = 720;
    }

    /**
     * 转换HTML到PPTX，保持原始样式
     * @param {string} html - HTML内容
     * @param {string} outputPath - 输出路径
     * @returns {Promise<string>} 生成的PPTX文件路径
     */
    async convert(html, outputPath) {
        console.log('[精确PPTX转换] 开始分析HTML样式');
        
        let puppeteer = null;
        let browser = null;
        let page = null;
        
        try {
            // 动态导入puppeteer
            puppeteer = require('puppeteer');
            
            // 启动浏览器
            browser = await puppeteer.launch({
                headless: 'new',
                args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
            });
            
            page = await browser.newPage();
            
            // 设置视口大小
            await page.setViewport({
                width: this.slideWidth,
                height: this.slideHeight,
                deviceScaleFactor: 1
            });
            
            // 加载HTML内容
            await page.setContent(html, { waitUntil: 'networkidle0' });
            
            // 提取页面元素属性
            const pageElements = await this.extractPageElements(page);
            console.log(`[精确PPTX转换] 提取到 ${pageElements.length} 个元素`);
            
            // 创建PPTX
            await this.createPPTXFromElements(pageElements, outputPath);
            
            console.log(`[精确PPTX转换] 转换完成: ${outputPath}`);
            return outputPath;
            
        } catch (error) {
            console.error('[精确PPTX转换] 转换失败:', error);
            
            // 如果Puppeteer失败，回退到简化版本
            if (error.message.includes('Chrome')) {
                console.warn('[精确PPTX转换] Chrome未找到，使用备选方案');
                return this.createFallbackPPTX(html, outputPath);
            }
            
            throw error;
            
        } finally {
            if (page) await page.close();
            if (browser) await browser.close();
        }
    }

    /**
     * 提取页面中所有可视元素的属性
     * @param {Page} page - Puppeteer页面对象
     * @returns {Promise<Array>} 元素属性数组
     */
    async extractPageElements(page) {
        return await page.evaluate(() => {
            
            // 颜色转换函数（简化版）
            function colorToHex(color) {
                if (!color || color === 'transparent' || color === 'rgba(0, 0, 0, 0)') {
                    return { hex: undefined, opacity: undefined };
                }

                if (color.startsWith('rgba(')) {
                    const match = color.match(/rgba\\((\\d+),\\s*(\\d+),\\s*(\\d+),\\s*([\\d.]+)\\)/);
                    if (match) {
                        const r = parseInt(match[1]).toString(16).padStart(2, '0');
                        const g = parseInt(match[2]).toString(16).padStart(2, '0');
                        const b = parseInt(match[3]).toString(16).padStart(2, '0');
                        const opacity = parseFloat(match[4]);
                        return { hex: r + g + b, opacity: opacity };
                    }
                }

                if (color.startsWith('rgb(')) {
                    const match = color.match(/rgb\\((\\d+),\\s*(\\d+),\\s*(\\d+)\\)/);
                    if (match) {
                        const r = parseInt(match[1]).toString(16).padStart(2, '0');
                        const g = parseInt(match[2]).toString(16).padStart(2, '0');
                        const b = parseInt(match[3]).toString(16).padStart(2, '0');
                        return { hex: r + g + b, opacity: undefined };
                    }
                }



                if (color.startsWith('#')) {
                    const hex = color.substring(1);
                    return { hex, opacity: undefined };
                }

                // 预定义颜色名称
                const colorMap = {
                    'black': '000000', 'white': 'ffffff', 'red': 'ff0000',
                    'green': '008000', 'blue': '0000ff', 'gray': '808080',
                    'silver': 'c0c0c0', 'maroon': '800000', 'yellow': 'ffff00',
                    'lime': '00ff00', 'aqua': '00ffff', 'teal': '008080',
                    'navy': '000080', 'fuchsia': 'ff00ff', 'purple': '800080'
                };
                
                return { hex: colorMap[color.toLowerCase()] || color, opacity: undefined };
            }

            // 解析元素样式
            function parseElementStyle(element) {
                const computedStyle = window.getComputedStyle(element);
                const rect = element.getBoundingClientRect();
                
                // 位置信息
                const position = {
                    left: Math.round(rect.left),
                    top: Math.round(rect.top),
                    width: Math.round(rect.width),
                    height: Math.round(rect.height)
                };
                
                // 背景色
                const backgroundColorResult = colorToHex(computedStyle.backgroundColor);
                const background = backgroundColorResult.hex ? {
                    color: backgroundColorResult.hex,
                    opacity: backgroundColorResult.opacity || 1.0
                } : undefined;
                
                // 文字样式
                const fontColorResult = colorToHex(computedStyle.color);
                const fontSize = parseFloat(computedStyle.fontSize);
                const fontWeight = parseInt(computedStyle.fontWeight) || 400;
                const fontFamily = computedStyle.fontFamily.split(',')[0].trim().replace(/['"]/g, '');
                
                const font = {
                    name: fontFamily || 'Arial',
                    size: Math.round(fontSize) || 16,
                    weight: fontWeight,
                    color: fontColorResult.hex || '000000',
                    italic: computedStyle.fontStyle === 'italic',
                    bold: fontWeight > 500
                };
                
                // 边框
                const borderColor = colorToHex(computedStyle.borderColor);
                const borderWidth = parseFloat(computedStyle.borderWidth);
                const border = (borderWidth > 0 && borderColor.hex) ? {
                    color: borderColor.hex,
                    width: borderWidth,
                    opacity: borderColor.opacity || 1.0
                } : undefined;
                
                // 阴影
                const boxShadow = computedStyle.boxShadow;
                let shadow = undefined;
                if (boxShadow && boxShadow !== 'none') {
                    const shadowMatch = boxShadow.match(/(\\d+)px\\s+(\\d+)px\\s+(\\d+)px\\s+(\\d+)px\\s+(.+)/);
                    if (shadowMatch) {
                        const shadowColor = colorToHex(shadowMatch[5]);
                        if (shadowColor.hex) {
                            shadow = {
                                offsetX: parseInt(shadowMatch[1]),
                                offsetY: parseInt(shadowMatch[2]),
                                blur: parseInt(shadowMatch[3]),
                                spread: parseInt(shadowMatch[4]),
                                color: shadowColor.hex,
                                opacity: shadowColor.opacity || 0.5
                            };
                        }
                    }
                }
                
                // 边框圆角
                const borderRadius = computedStyle.borderRadius;
                let borderRadiusValue = undefined;
                if (borderRadius && borderRadius !== '0px') {
                    const radiusParts = borderRadius.split(' ').map(part => parseFloat(part));
                    borderRadiusValue = radiusParts[0] || 0;
                }
                
                // 文本内容
                const innerText = element.textContent ? element.textContent.trim() : '';
                
                // 文本对齐
                const textAlign = computedStyle.textAlign;
                
                // 透明度
                const opacity = parseFloat(computedStyle.opacity);
                
                return {
                    tagName: element.tagName.toLowerCase(),
                    position,
                    background,
                    font,
                    border,
                    shadow,
                    borderRadius: borderRadiusValue,
                    innerText,
                    textAlign: textAlign !== 'left' ? textAlign : undefined,
                    opacity: opacity !== 1 ? opacity : undefined,
                    zIndex: parseInt(computedStyle.zIndex) || 0
                };
            }
            
            // 过滤有效的可视元素
            function isValidElement(element, style) {
                // 跳过不可见元素
                if (style.position.width <= 0 || style.position.height <= 0) return false;
                if (window.getComputedStyle(element).display === 'none') return false;
                if (window.getComputedStyle(element).visibility === 'hidden') return false;
                
                // 跳过script、style等标签
                const skipTags = ['script', 'style', 'meta', 'link', 'head', 'noscript'];
                if (skipTags.includes(element.tagName.toLowerCase())) return false;
                
                // 必须有可视内容
                const hasBackground = style.background && style.background.color;
                const hasBorder = style.border && style.border.color;
                const hasText = style.innerText && style.innerText.length > 0;
                const hasShadow = style.shadow && style.shadow.color;
                
                return hasBackground || hasBorder || hasText || hasShadow;
            }
            
            // 获取所有DOM元素
            const allElements = document.querySelectorAll('*');
            const validElements = [];
            
            for (const element of allElements) {
                const style = parseElementStyle(element);
                if (isValidElement(element, style)) {
                    validElements.push(style);
                }
            }
            
            // 按z-index和DOM顺序排序
            validElements.sort((a, b) => {
                if (a.zIndex !== b.zIndex) {
                    return a.zIndex - b.zIndex;
                }
                return 0; // 保持原有DOM顺序
            });
            
            console.log(`[样式提取] 找到 ${validElements.length} 个有效元素`);
            return validElements;
        });
    }

    /**
     * 从提取的元素创建PPTX
     * @param {Array} elements - 元素属性数组
     * @param {string} outputPath - 输出路径
     */
    async createPPTXFromElements(elements, outputPath) {
        const pres = new PptxGenJS();
        
        // 设置幻灯片尺寸为16:9，1280x720px
        pres.defineLayout({ 
            name: 'CUSTOM', 
            width: this.slideWidth / 96, // 转换为英寸
            height: this.slideHeight / 96 
        });
        pres.layout = 'CUSTOM';
        
        // 创建单页幻灯片包含所有元素
        const slide = pres.addSlide();
        
        console.log(`[PPTX创建] 开始添加 ${elements.length} 个元素`);
        
        for (const [index, element] of elements.entries()) {
            try {
                this.addElementToSlide(slide, element);
            } catch (error) {
                console.warn(`[PPTX创建] 添加元素 ${index} 失败:`, error.message);
            }
        }
        
        // 保存文件
        await pres.writeFile({ fileName: outputPath });
        console.log(`[PPTX创建] 文件保存完成`);
    }

    /**
     * 将单个元素添加到幻灯片
     * @param {Object} slide - PptxGenJS幻灯片对象
     * @param {Object} element - 元素样式对象
     */
    addElementToSlide(slide, element) {
        const { position, background, font, border, shadow, borderRadius, innerText, textAlign, opacity } = element;
        
        // 转换坐标到英寸（PptxGenJS使用英寸）
        const x = position.left / 96;
        const y = position.top / 96;
        const w = position.width / 96;
        const h = position.height / 96;
        
        // 如果有文本内容
        if (innerText && innerText.length > 0) {
            const textOptions = {
                x, y, w, h,
                fontSize: font.size,
                fontFace: font.name,
                color: font.color,
                bold: font.bold,
                italic: font.italic,
                align: this.convertTextAlign(textAlign),
                valign: 'top'
            };
            
            // 如果有背景色或边框，使用形状+文本
            if (background || border || borderRadius) {
                // 先添加背景形状
                const shapeOptions = {
                    x, y, w, h,
                    fill: background ? { color: background.color } : { color: 'FFFFFF', transparency: 100 },
                    line: border ? { 
                        color: border.color, 
                        width: border.width 
                    } : { width: 0 }
                };
                
                if (borderRadius > 0) {
                    slide.addShape(pres.ShapeType.roundRect, shapeOptions);
                } else {
                    slide.addShape(pres.ShapeType.rect, shapeOptions);
                }
            }
            
            // 添加文本
            slide.addText(innerText, textOptions);
            
        } else {
            // 没有文本，只添加形状
            const shapeOptions = {
                x, y, w, h,
                fill: background ? { color: background.color } : { color: 'FFFFFF', transparency: 100 },
                line: border ? { 
                    color: border.color, 
                    width: border.width 
                } : { width: 0 }
            };
            
            if (borderRadius > 0) {
                slide.addShape(pres.ShapeType.roundRect, shapeOptions);
            } else {
                slide.addShape(pres.ShapeType.rect, shapeOptions);
            }
        }
    }

    /**
     * 转换文本对齐方式
     * @param {string} textAlign - CSS文本对齐
     * @returns {string} PptxGenJS对齐方式
     */
    convertTextAlign(textAlign) {
        switch (textAlign) {
            case 'center': return 'center';
            case 'right': return 'right';
            case 'justify': return 'justify';
            default: return 'left';
        }
    }

    /**
     * 备选方案：创建简化版PPTX
     * @param {string} html - HTML内容
     * @param {string} outputPath - 输出路径
     */
    async createFallbackPPTX(html, outputPath) {
        console.log('[PPTX转换] 使用备选方案创建PPTX');
        
        const { JSDOM } = require('jsdom');
        const dom = new JSDOM(html);
        const document = dom.window.document;
        
        const pres = new PptxGenJS();
        pres.defineLayout({ name: 'A4', width: 10, height: 7.5 });
        pres.layout = 'A4';
        
        const slide = pres.addSlide();
        
        // 提取标题
        const title = document.querySelector('title')?.textContent || 
                     document.querySelector('h1')?.textContent || 
                     '网页内容';
        
        slide.addText(title, {
            x: 0.5, y: 0.5, w: 9, h: 1,
            fontSize: 24, bold: true, color: '1A73E8'
        });
        
        // 提取主要内容
        const bodyText = document.body?.textContent?.trim().substring(0, 800) || '';
        slide.addText(bodyText, {
            x: 0.5, y: 1.8, w: 9, h: 5,
            fontSize: 14, color: '333333'
        });
        
        await pres.writeFile({ fileName: outputPath });
        console.log(`[PPTX转换] 备选方案完成: ${outputPath}`);
        
        return outputPath;
    }
}

module.exports = PuppeteerHTMLtoPPTXConverter;
