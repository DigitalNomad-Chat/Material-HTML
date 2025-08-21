const PptxGenJS = require('pptxgenjs');
const { JSDOM } = require('jsdom');

/**
 * 增强版HTML到PPTX转换器
 * 支持CSS样式提取和更智能的内容分析
 */
class EnhancedHTMLtoPPTXConverter {
    constructor() {
        this.supportedColors = {
            'primary': '1A73E8',
            'primary-dark': '0d47a1', 
            'accent': 'ff4081',
            'text': '202124',
            'text-secondary': '5f6368'
        };
    }

    /**
     * 转换HTML到PPTX
     * @param {string} html - HTML内容
     * @param {string} outputPath - 输出路径
     * @param {Object} options - 转换选项
     * @returns {Promise<string>} 生成的PPTX文件路径
     */
    async convert(html, outputPath, options = {}) {
        console.log('[增强PPTX转换] 开始分析HTML内容');
        
        try {
            // 创建PPTX演示文稿
            const pres = new PptxGenJS();
            pres.defineLayout({ name: 'MATERIAL', width: 10, height: 5.625 }); // 16:9比例
            pres.layout = 'MATERIAL';
            
            // 解析HTML和CSS
            const { document, styles } = this.parseHTMLWithStyles(html);
            
            // 分析页面结构
            const pageStructure = this.analyzePageStructure(document);
            console.log(`[增强PPTX转换] 识别到 ${pageStructure.length} 个内容区域`);
            
            // 生成幻灯片
            if (pageStructure.length === 0) {
                this.createDefaultSlide(pres, document, styles);
            } else {
                pageStructure.forEach((section, index) => {
                    this.createSlideFromSection(pres, section, styles, index);
                });
            }
            
            // 保存文件
            await pres.writeFile({ fileName: outputPath });
            console.log(`[增强PPTX转换] 转换完成: ${outputPath}`);
            
            return outputPath;
            
        } catch (error) {
            console.error('[增强PPTX转换] 转换失败:', error);
            throw error;
        }
    }

    /**
     * 解析HTML并提取CSS样式
     * @param {string} html - HTML内容
     * @returns {Object} 包含document和styles的对象
     */
    parseHTMLWithStyles(html) {
        const dom = new JSDOM(html);
        const document = dom.window.document;
        
        // 提取CSS变量和样式
        const styles = this.extractCSSVariables(document);
        
        return { document, styles };
    }

    /**
     * 提取CSS变量和主要样式
     * @param {Document} document - DOM文档
     * @returns {Object} 样式对象
     */
    extractCSSVariables(document) {
        const styles = {
            colors: { ...this.supportedColors },
            fonts: {
                primary: 'Arial',
                size: {
                    h1: 28,
                    h2: 24,
                    h3: 20,
                    p: 16,
                    small: 14
                }
            }
        };
        
        // 查找CSS变量定义
        const styleElements = document.querySelectorAll('style');
        styleElements.forEach(styleEl => {
            const cssText = styleEl.textContent;
            
            // 提取CSS变量
            const variableMatches = cssText.match(/--[\w-]+:\s*([^;]+);/g);
            if (variableMatches) {
                variableMatches.forEach(match => {
                    const [property, value] = match.split(':');
                    const varName = property.trim().replace('--', '');
                    const varValue = value.replace(';', '').trim();
                    
                    if (varName.includes('primary')) {
                        styles.colors.primary = this.parseColor(varValue) || styles.colors.primary;
                    } else if (varName.includes('accent')) {
                        styles.colors.accent = this.parseColor(varValue) || styles.colors.accent;
                    } else if (varName.includes('text')) {
                        styles.colors.text = this.parseColor(varValue) || styles.colors.text;
                    }
                });
            }
        });
        
        return styles;
    }

    /**
     * 分析页面结构
     * @param {Document} document - DOM文档
     * @returns {Array} 页面结构数组
     */
    analyzePageStructure(document) {
        const sections = [];
        
        // 1. 查找头部区域
        const header = document.querySelector('header');
        if (header) {
            sections.push({
                type: 'title',
                element: header,
                title: this.extractTitle(header),
                subtitle: this.extractSubtitle(header),
                priority: 1
            });
        }
        
        // 2. 查找主要内容区域
        const mainContainers = document.querySelectorAll('.card, .feature-card, .demo-section, section, article');
        mainContainers.forEach((container, index) => {
            const title = this.extractElementTitle(container);
            const content = this.extractElementContent(container);
            
            if (title || content.length > 50) {
                sections.push({
                    type: 'content',
                    element: container,
                    title: title,
                    content: content,
                    features: this.extractFeatures(container),
                    priority: 2
                });
            }
        });
        
        // 3. 查找功能特性区域
        const featuresContainer = document.querySelector('.features');
        if (featuresContainer) {
            const featureCards = featuresContainer.querySelectorAll('.feature-card');
            if (featureCards.length > 0) {
                sections.push({
                    type: 'features',
                    element: featuresContainer,
                    title: '核心功能',
                    features: Array.from(featureCards).map(card => ({
                        icon: this.extractIcon(card),
                        title: card.querySelector('.feature-title')?.textContent?.trim() || '',
                        description: card.querySelector('p')?.textContent?.trim() || ''
                    })),
                    priority: 2
                });
            }
        }
        
        // 4. 查找代码示例区域
        const codeBlocks = document.querySelectorAll('.code-preview, pre, code');
        if (codeBlocks.length > 0) {
            sections.push({
                type: 'code',
                element: codeBlocks[0].parentElement,
                title: '代码示例',
                content: Array.from(codeBlocks).map(block => block.textContent.trim()).join('\n'),
                priority: 3
            });
        }
        
        return sections.sort((a, b) => a.priority - b.priority);
    }

    /**
     * 提取元素标题
     * @param {Element} element - DOM元素
     * @returns {string} 标题文本
     */
    extractElementTitle(element) {
        const titleSelectors = ['h1', 'h2', 'h3', 'h4', '.title', '.feature-title', '.card-title'];
        
        for (const selector of titleSelectors) {
            const titleEl = element.querySelector(selector);
            if (titleEl) {
                return titleEl.textContent.trim();
            }
        }
        
        return '';
    }

    /**
     * 提取元素内容
     * @param {Element} element - DOM元素
     * @returns {string} 内容文本
     */
    extractElementContent(element) {
        const contentElements = element.querySelectorAll('p, .content, .description');
        
        return Array.from(contentElements)
            .map(el => el.textContent.trim())
            .filter(text => text.length > 0)
            .join('\n\n');
    }

    /**
     * 提取标题
     * @param {Element} element - DOM元素
     * @returns {string} 标题
     */
    extractTitle(element) {
        const titleEl = element.querySelector('.logo, h1, .title');
        return titleEl ? titleEl.textContent.trim() : '';
    }

    /**
     * 提取副标题
     * @param {Element} element - DOM元素
     * @returns {string} 副标题
     */
    extractSubtitle(element) {
        const subtitleEl = element.querySelector('.tagline, .subtitle, p');
        return subtitleEl ? subtitleEl.textContent.trim() : '';
    }

    /**
     * 提取图标
     * @param {Element} element - DOM元素
     * @returns {string} 图标文本
     */
    extractIcon(element) {
        const iconEl = element.querySelector('.feature-icon i, i');
        return iconEl ? iconEl.className : '';
    }

    /**
     * 提取功能特性
     * @param {Element} element - DOM元素
     * @returns {Array} 功能数组
     */
    extractFeatures(element) {
        const listItems = element.querySelectorAll('li, .item, .point');
        
        return Array.from(listItems)
            .map(item => item.textContent.trim())
            .filter(text => text.length > 0);
    }

    /**
     * 创建标题幻灯片
     * @param {PptxGenJS} pres - PPTX对象
     * @param {Object} section - 内容区域对象
     * @param {Object} styles - 样式对象
     */
    createTitleSlide(pres, section, styles) {
        const slide = pres.addSlide();
        
        // 创建渐变背景
        slide.addShape(pres.ShapeType.rect, {
            x: 0, y: 0, w: '100%', h: '100%',
            fill: {
                type: 'gradient',
                angle: 45,
                colors: [
                    { position: 0, color: styles.colors.primary },
                    { position: 100, color: styles.colors['primary-dark'] || '0d47a1' }
                ]
            }
        });
        
        // 装饰性圆形元素
        slide.addShape(pres.ShapeType.ellipse, {
            x: 7.5, y: 0.5, w: 3, h: 3,
            fill: { color: 'FFFFFF' },
            transparency: 90,
            line: { width: 0 }
        });
        
        slide.addShape(pres.ShapeType.ellipse, {
            x: -1, y: 3, w: 2.5, h: 2.5,
            fill: { color: 'FFFFFF' },
            transparency: 85,
            line: { width: 0 }
        });
        
        // 主标题容器
        slide.addShape(pres.ShapeType.rect, {
            x: 1, y: 1.8, w: 8, h: 1.5,
            fill: { color: 'FFFFFF' },
            transparency: 10,
            line: { width: 0 }
        });
        
        // 主标题
        if (section.title) {
            slide.addText(section.title, {
                x: 1, y: 1.8, w: 8, h: 1.5,
                fontSize: 32,
                bold: true,
                color: styles.colors.primary,
                align: 'center',
                fontFace: 'Arial',
                valign: 'middle'
            });
        }
        
        // 副标题
        if (section.subtitle) {
            slide.addText(section.subtitle, {
                x: 1, y: 3.5, w: 8, h: 0.8,
                fontSize: 16,
                color: 'FFFFFF',
                align: 'center',
                fontFace: 'Arial',
                transparency: 20
            });
        }
        
        // 底部装饰条
        slide.addShape(pres.ShapeType.rect, {
            x: 0, y: 5.1, w: '100%', h: 0.5,
            fill: { color: styles.colors.accent || 'ff4081' },
            transparency: 30,
            line: { width: 0 }
        });
    }

    /**
     * 创建内容幻灯片
     * @param {PptxGenJS} pres - PPTX对象
     * @param {Object} section - 内容区域对象
     * @param {Object} styles - 样式对象
     */
    createContentSlide(pres, section, styles) {
        const slide = pres.addSlide();
        
        // 背景渐变
        slide.addShape(pres.ShapeType.rect, {
            x: 0, y: 0, w: '100%', h: '100%',
            fill: {
                type: 'gradient',
                angle: 135,
                colors: [
                    { position: 0, color: 'FFFFFF' },
                    { position: 100, color: 'F8F9FA' }
                ]
            }
        });
        
        // 左侧装饰条
        slide.addShape(pres.ShapeType.rect, {
            x: 0, y: 0, w: 0.2, h: '100%',
            fill: { color: styles.colors.primary },
            line: { width: 0 }
        });
        
        // 标题区域
        if (section.title) {
            // 标题背景
            slide.addShape(pres.ShapeType.rect, {
                x: 0.5, y: 0.3, w: 9, h: 1,
                fill: { color: styles.colors.primary },
                transparency: 10,
                line: { width: 0 }
            });
            
            slide.addText(section.title, {
                x: 0.7, y: 0.3, w: 8.6, h: 1,
                fontSize: 24,
                bold: true,
                color: styles.colors.primary,
                fontFace: 'Arial',
                valign: 'middle'
            });
        }
        
        // 内容区域
        if (section.content) {
            const contentY = section.title ? 1.5 : 0.5;
            const contentHeight = section.title ? 3.5 : 4.5;
            
            // 内容背景卡片
            slide.addShape(pres.ShapeType.rect, {
                x: 0.5, y: contentY, w: 9, h: contentHeight,
                fill: { color: 'FFFFFF' },
                line: { color: 'E0E0E0', width: 1 },
                shadow: {
                    type: 'outer',
                    blur: 3,
                    offset: { x: 2, y: 2 },
                    color: '000000',
                    transparency: 80
                }
            });
            
            slide.addText(section.content, {
                x: 0.8, y: contentY + 0.2, w: 8.4, h: contentHeight - 0.4,
                fontSize: 14,
                color: styles.colors.text || '333333',
                fontFace: 'Arial',
                valign: 'top',
                lineSpacing: 20
            });
        }
        
        // 特性列表
        if (section.features && section.features.length > 0) {
            const featuresY = section.content ? 4.2 : 1.5;
            
            section.features.slice(0, 3).forEach((feature, index) => {
                const itemY = featuresY + (index * 0.4);
                
                // 特性点
                slide.addShape(pres.ShapeType.ellipse, {
                    x: 0.8, y: itemY + 0.1, w: 0.2, h: 0.2,
                    fill: { color: styles.colors.accent || 'ff4081' },
                    line: { width: 0 }
                });
                
                slide.addText(feature, {
                    x: 1.2, y: itemY, w: 8, h: 0.4,
                    fontSize: 12,
                    color: styles.colors['text-secondary'] || '666666',
                    fontFace: 'Arial'
                });
            });
        }
        
        // 右下角装饰
        slide.addShape(pres.ShapeType.ellipse, {
            x: 8.5, y: 4.5, w: 2, h: 2,
            fill: { color: styles.colors.primary },
            transparency: 90,
            line: { width: 0 }
        });
    }

    /**
     * 创建功能特性幻灯片
     * @param {PptxGenJS} pres - PPTX对象
     * @param {Object} section - 内容区域对象
     * @param {Object} styles - 样式对象
     */
    createFeaturesSlide(pres, section, styles) {
        const slide = pres.addSlide();
        
        // 背景渐变
        slide.addShape(pres.ShapeType.rect, {
            x: 0, y: 0, w: '100%', h: '100%',
            fill: {
                type: 'gradient',
                angle: 90,
                colors: [
                    { position: 0, color: 'F8F9FA' },
                    { position: 100, color: 'FFFFFF' }
                ]
            }
        });
        
        // 标题区域背景
        slide.addShape(pres.ShapeType.rect, {
            x: 0, y: 0, w: '100%', h: 1.2,
            fill: { color: styles.colors.primary },
            line: { width: 0 }
        });
        
        // 标题
        slide.addText(section.title || '功能特性', {
            x: 0.5, y: 0.2, w: 9, h: 0.8,
            fontSize: 28,
            bold: true,
            color: 'FFFFFF',
            fontFace: 'Arial',
            align: 'center',
            valign: 'middle'
        });
        
        // 功能卡片布局
        const features = section.features.slice(0, 6); // 最多6个功能
        const cols = Math.min(3, features.length);
        const rows = Math.ceil(features.length / cols);
        
        features.forEach((feature, index) => {
            const col = index % cols;
            const row = Math.floor(index / cols);
            
            const x = 0.5 + col * 3.2;
            const y = 1.5 + row * 2;
            
            // 功能卡片背景
            slide.addShape(pres.ShapeType.rect, {
                x: x, y: y, w: 3, h: 1.8,
                fill: { color: 'FFFFFF' },
                line: { color: styles.colors.primary, width: 2 },
                shadow: {
                    type: 'outer',
                    blur: 4,
                    offset: { x: 2, y: 2 },
                    color: '000000',
                    transparency: 85
                }
            });
            
            // 功能图标背景圆圈
            slide.addShape(pres.ShapeType.ellipse, {
                x: x + 0.1, y: y + 0.1, w: 0.5, h: 0.5,
                fill: { color: styles.colors.primary },
                transparency: 20,
                line: { width: 0 }
            });
            
            // 功能图标（用文本代替图标）
            slide.addText('●', {
                x: x + 0.1, y: y + 0.1, w: 0.5, h: 0.5,
                fontSize: 20,
                color: styles.colors.primary,
                fontFace: 'Arial',
                align: 'center',
                valign: 'middle'
            });
            
            // 功能标题
            slide.addText(feature.title, {
                x: x + 0.1, y: y + 0.7, w: 2.8, h: 0.4,
                fontSize: 14,
                bold: true,
                color: styles.colors.primary,
                fontFace: 'Arial'
            });
            
            // 功能描述
            slide.addText(feature.description, {
                x: x + 0.1, y: y + 1.1, w: 2.8, h: 0.6,
                fontSize: 11,
                color: styles.colors.text || '333333',
                fontFace: 'Arial',
                lineSpacing: 16
            });
        });
        
        // 底部装饰波浪
        slide.addShape(pres.ShapeType.rect, {
            x: 0, y: 5.2, w: '100%', h: 0.4,
            fill: { color: styles.colors.accent || 'ff4081' },
            transparency: 70,
            line: { width: 0 }
        });
    }

    /**
     * 创建代码幻灯片
     * @param {PptxGenJS} pres - PPTX对象
     * @param {Object} section - 内容区域对象
     * @param {Object} styles - 样式对象
     */
    createCodeSlide(pres, section, styles) {
        const slide = pres.addSlide();
        
        // 深色主题背景
        slide.addShape(pres.ShapeType.rect, {
            x: 0, y: 0, w: '100%', h: '100%',
            fill: { color: '1E1E1E' },
            line: { width: 0 }
        });
        
        // 标题背景条
        slide.addShape(pres.ShapeType.rect, {
            x: 0, y: 0, w: '100%', h: 1,
            fill: { color: '2D2D30' },
            line: { width: 0 }
        });
        
        // 标题
        slide.addText(section.title, {
            x: 0.5, y: 0.2, w: 9, h: 0.6,
            fontSize: 20,
            bold: true,
            color: 'FFFFFF',
            fontFace: 'Arial',
            valign: 'middle'
        });
        
        // 代码容器背景
        slide.addShape(pres.ShapeType.rect, {
            x: 0.5, y: 1.2, w: 9, h: 4,
            fill: { color: '252526' },
            line: { color: '3C3C3C', width: 1 },
            shadow: {
                type: 'inner',
                blur: 2,
                color: '000000',
                transparency: 50
            }
        });
        
        // 代码窗口装饰点
        ['FF5F56', 'FFBD2E', '27CA3F'].forEach((color, index) => {
            slide.addShape(pres.ShapeType.ellipse, {
                x: 0.8 + (index * 0.3), y: 1.4, w: 0.15, h: 0.15,
                fill: { color: color },
                line: { width: 0 }
            });
        });
        
        // 代码内容
        slide.addText(section.content, {
            x: 0.8, y: 1.8, w: 8.4, h: 3.2,
            fontSize: 11,
            color: 'D4D4D4',
            fontFace: 'Consolas',
            valign: 'top',
            lineSpacing: 14
        });
        
        // 语法高亮模拟（简化版）
        if (section.content.includes('HTML')) {
            slide.addText('<!-- HTML 示例 -->', {
                x: 0.8, y: 1.8, w: 8.4, h: 0.3,
                fontSize: 11,
                color: '6A9955',  // 绿色注释
                fontFace: 'Consolas'
            });
        }
        
        // 底部提示
        slide.addText('💡 在编辑器中编写代码，实时预览效果', {
            x: 0.5, y: 5.3, w: 9, h: 0.3,
            fontSize: 12,
            color: '888888',
            fontFace: 'Arial',
            align: 'center'
        });
    }

    /**
     * 根据区域类型创建幻灯片
     * @param {PptxGenJS} pres - PPTX对象
     * @param {Object} section - 内容区域对象
     * @param {Object} styles - 样式对象
     * @param {number} index - 索引
     */
    createSlideFromSection(pres, section, styles, index) {
        console.log(`[增强PPTX转换] 创建 ${section.type} 类型幻灯片`);
        
        switch (section.type) {
            case 'title':
                this.createTitleSlide(pres, section, styles);
                break;
            case 'features':
                this.createFeaturesSlide(pres, section, styles);
                break;
            case 'code':
                this.createCodeSlide(pres, section, styles);
                break;
            default:
                this.createContentSlide(pres, section, styles);
        }
    }

    /**
     * 创建默认幻灯片
     * @param {PptxGenJS} pres - PPTX对象
     * @param {Document} document - DOM文档
     * @param {Object} styles - 样式对象
     */
    createDefaultSlide(pres, document, styles) {
        const slide = pres.addSlide();
        
        const title = document.querySelector('title')?.textContent || 
                     document.querySelector('h1')?.textContent || 
                     '网页转换';
        
        const content = document.body?.textContent?.trim().substring(0, 500) || '无内容';
        
        slide.addText(title, {
            x: 0.5, y: 0.5, w: 9, h: 1,
            fontSize: 24, bold: true, color: styles.colors.primary
        });
        
        slide.addText(content, {
            x: 0.5, y: 1.8, w: 9, h: 3.5,
            fontSize: 16, color: styles.colors.text
        });
    }

    /**
     * 解析颜色值
     * @param {string} colorStr - 颜色字符串
     * @returns {string} 十六进制颜色
     */
    parseColor(colorStr) {
        if (!colorStr) return null;
        
        // 十六进制颜色
        const hexMatch = colorStr.match(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})/);
        if (hexMatch) {
            let hex = hexMatch[1];
            if (hex.length === 3) {
                hex = hex.split('').map(c => c + c).join('');
            }
            return hex.toUpperCase();
        }
        
        // RGB转十六进制
        const rgbMatch = colorStr.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
        if (rgbMatch) {
            const r = parseInt(rgbMatch[1]).toString(16).padStart(2, '0');
            const g = parseInt(rgbMatch[2]).toString(16).padStart(2, '0');
            const b = parseInt(rgbMatch[3]).toString(16).padStart(2, '0');
            return (r + g + b).toUpperCase();
        }
        
        return null;
    }
}

module.exports = EnhancedHTMLtoPPTXConverter;
