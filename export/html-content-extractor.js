/**
 * HTML内容提取器
 * 负责从编辑器中提取HTML、CSS、JS内容并组合成完整的HTML文档
 */

class HTMLContentExtractor {
    /**
     * 组合HTML、CSS、JS为完整的HTML文档
     * @param {string} html - HTML内容
     * @param {string} css - CSS内容
     * @param {string} js - JavaScript内容
     * @returns {string} 完整的HTML文档
     */
    combineContent(html, css, js) {
        // 检查是否是完整的HTML文档
        if (html.includes('<!DOCTYPE html>') || html.includes('<html')) {
            // 如果是完整文档，在适当位置插入CSS和JS
            let finalHtml = html;
            
            // 插入CSS
            if (css && css.trim()) {
                const cssTag = `<style>\n${css}\n</style>`;
                if (finalHtml.includes('</head>')) {
                    finalHtml = finalHtml.replace('</head>', `${cssTag}\n</head>`);
                } else if (finalHtml.includes('<head>')) {
                    finalHtml = finalHtml.replace('<head>', `<head>\n${cssTag}`);
                } else {
                    // 如果没有head标签，在html标签后添加
                    finalHtml = finalHtml.replace('<html>', `<html>\n<head>\n${cssTag}\n</head>`);
                }
            }
            
            // 插入JavaScript
            if (js && js.trim()) {
                const jsTag = `<script>\n${js}\n</script>`;
                if (finalHtml.includes('</body>')) {
                    finalHtml = finalHtml.replace('</body>', `${jsTag}\n</body>`);
                } else {
                    finalHtml += `\n${jsTag}`;
                }
            }
            
            return finalHtml;
        } else {
            // 如果只是HTML片段，构建完整文档
            return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>导出文档</title>
    <style>
        ${css || ''}
    </style>
</head>
<body>
    ${html}
    <script>
        ${js || ''}
    </script>
</body>
</html>`;
        }
    }

    /**
     * 清理HTML内容，移除可能影响导出的元素
     * @param {string} html - HTML内容
     * @returns {string} 清理后的HTML
     */
    cleanHtmlForExport(html) {
        // 移除可能影响导出的脚本和样式
        let cleanedHtml = html;
        
        // 移除编辑器相关的脚本
        cleanedHtml = cleanedHtml.replace(/<script[^>]*src[^>]*codemirror[^>]*><\/script>/gi, '');
        cleanedHtml = cleanedHtml.replace(/<link[^>]*codemirror[^>]*>/gi, '');
        
        // 移除可能的编辑器容器
        cleanedHtml = cleanedHtml.replace(/<div[^>]*class[^>]*CodeMirror[^>]*>.*?<\/div>/gis, '');
        
        return cleanedHtml;
    }

    /**
     * 提取HTML中的所有图片链接
     * @param {string} html - HTML内容
     * @returns {Array} 图片链接数组
     */
    extractImageUrls(html) {
        const imgRegex = /<img[^>]+src\s*=\s*["']([^"']+)["'][^>]*>/gi;
        const bgImageRegex = /background-image\s*:\s*url\s*\(\s*["']?([^"')]+)["']?\s*\)/gi;
        const urls = [];

        // 提取img标签中的src
        let match;
        while ((match = imgRegex.exec(html)) !== null) {
            urls.push(match[1]);
        }

        // 提取CSS中的background-image
        while ((match = bgImageRegex.exec(html)) !== null) {
            urls.push(match[1]);
        }

        // 去重并过滤有效URL
        return [...new Set(urls)].filter(url => 
            url && 
            url.trim() && 
            !url.startsWith('data:') && // 排除base64图片
            !url.startsWith('#') // 排除锚点
        );
    }

    /**
     * 分析HTML内容的复杂度
     * @param {string} html - HTML内容
     * @returns {Object} 复杂度分析结果
     */
    analyzeComplexity(html) {
        const analysis = {
            hasImages: false,
            hasVideos: false,
            hasTables: false,
            hasComplexLayout: false,
            estimatedPages: 1,
            elementCount: 0
        };

        // 检查图片
        analysis.hasImages = /<img[^>]*>/i.test(html);
        
        // 检查视频
        analysis.hasVideos = /<video[^>]*>/i.test(html) || /<iframe[^>]*>/i.test(html);
        
        // 检查表格
        analysis.hasTables = /<table[^>]*>/i.test(html);
        
        // 检查复杂布局
        analysis.hasComplexLayout = /position\s*:\s*(absolute|fixed)/i.test(html) ||
                                   /display\s*:\s*(grid|flex)/i.test(html);
        
        // 估算元素数量
        const elementMatches = html.match(/<[^/][^>]*>/g);
        analysis.elementCount = elementMatches ? elementMatches.length : 0;
        
        // 估算页面数量（基于内容长度）
        const contentLength = html.replace(/<[^>]*>/g, '').length;
        analysis.estimatedPages = Math.max(1, Math.ceil(contentLength / 3000)); // 每3000字符一页
        
        return analysis;
    }
}

module.exports = HTMLContentExtractor;
