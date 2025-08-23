// script.js - Final Version with All Enhancements

let htmlEditor, cssEditor, jsEditor;

// Store layout preferences
let layoutPreferences = {
    editorWidth: 50, // percentage
    previewWidth: 50, // percentage
    editorCollapsed: false
};

// 添加拖动状态变量
let isDragging = false;
let lastRenderTime = 0;
const RENDER_THROTTLE = 16; // 约60fps

const DEFAULT_HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Material HTML 编辑器</title>
    <!-- 引入Google字体 -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;700&display=swap" rel="stylesheet">
    <!-- 引入图标 -->
    <link rel="stylesheet" href="https://cdn.bootcdn.net/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        :root {
            --primary: #1A73E8;
            --primary-dark: #0d47a1;
            --primary-light: #e3f2fd;
            --accent: #ff4081;
            --text: #202124;
            --text-secondary: #5f6368;
            --background: #f8f9fa;
            --card-bg: #ffffff;
            --border: #dadce0;
            --shadow-sm: 0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24);
            --shadow-md: 0 4px 6px rgba(0,0,0,0.1), 0 1px 3px rgba(0,0,0,0.08);
            --shadow-lg: 0 10px 20px rgba(0,0,0,0.15), 0 3px 6px rgba(0,0,0,0.1);
            --anim: cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body { 
            font-family: 'Noto Sans SC', sans-serif;
            background-color: var(--background);
            color: var(--text);
            line-height: 1.6;
            padding: 0;
            margin: 0;
            overflow-x: hidden;
        }
        
        .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 2rem;
        }
        
        header {
            background: linear-gradient(135deg, var(--primary), var(--primary-dark));
            color: white;
            padding: 3rem 2rem;
            text-align: center;
            box-shadow: var(--shadow-md);
            position: relative;
            overflow: hidden;
        }
        
        header::before {
            content: "";
            position: absolute;
            top: -50%;
            left: -50%;
            width: 200%;
            height: 200%;
            background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 70%);
            transform: rotate(30deg);
        }
        
        .logo {
            font-size: 2.5rem;
            font-weight: 700;
            margin-bottom: 1rem;
            position: relative;
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
        }
        
        .tagline {
            font-size: 1.2rem;
            opacity: 0.9;
            max-width: 600px;
            margin: 0 auto;
            position: relative;
        }
        
        .card {
            background-color: var(--card-bg);
            border-radius: 8px;
            box-shadow: var(--shadow-sm);
            padding: 2rem;
            margin: 2rem 0;
            transition: transform 0.3s var(--anim), box-shadow 0.3s var(--anim);
        }
        
        .card:hover {
            transform: translateY(-5px);
            box-shadow: var(--shadow-md);
        }
        
        h1 {
            color: var(--primary);
            margin-bottom: 1rem;
            font-weight: 700;
        }
        
        h2 {
            color: var(--primary);
            margin: 1.5rem 0 1rem;
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }
        
        h2 i {
            font-size: 1.2rem;
        }
        
        p {
            margin-bottom: 1rem;
            color: var(--text-secondary);
        }
        
        .features {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
            gap: 1.5rem;
            margin: 2rem 0;
        }
        
        .feature-card {
            background-color: var(--card-bg);
            border-radius: 8px;
            box-shadow: var(--shadow-sm);
            padding: 1.5rem;
            transition: transform 0.3s var(--anim), box-shadow 0.3s var(--anim);
            border-top: 3px solid var(--primary);
        }
        
        .feature-card:hover {
            transform: translateY(-5px);
            box-shadow: var(--shadow-md);
        }
        
        .feature-icon {
            background-color: var(--primary-light);
            color: var(--primary);
            width: 50px;
            height: 50px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 1.5rem;
            margin-bottom: 1rem;
        }
        
        .feature-title {
            font-weight: 600;
            margin-bottom: 0.5rem;
            color: var(--text);
        }
        
        .btn {
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
            padding: 0.75rem 1.5rem;
            background-color: var(--primary);
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-weight: 500;
            font-size: 1rem;
            box-shadow: var(--shadow-sm);
            transition: all 0.3s var(--anim);
            text-decoration: none;
        }
        
        .btn:hover {
            background-color: var(--primary-dark);
            box-shadow: var(--shadow-md);
            transform: translateY(-2px);
        }
        
        .btn-accent {
            background-color: var(--accent);
        }
        
        .btn-accent:hover {
            background-color: #e91e63;
        }
        
        .btn-group {
            display: flex;
            gap: 1rem;
            flex-wrap: wrap;
            margin: 1.5rem 0;
        }
        
        a {
            color: var(--primary);
            text-decoration: none;
            transition: color 0.2s var(--anim);
        }
        
        a:hover {
            color: var(--primary-dark);
            text-decoration: underline;
        }
        
        .demo-section {
            background-color: var(--primary-light);
            padding: 2rem;
            border-radius: 8px;
            margin: 2rem 0;
        }
        
        .code-preview {
            background-color: #282c34;
            color: #abb2bf;
            padding: 1.5rem;
            border-radius: 8px;
            overflow-x: auto;
            margin: 1.5rem 0;
            font-family: monospace;
        }
        
        footer {
            background-color: var(--primary-dark);
            color: white;
            padding: 2rem;
            text-align: center;
            margin-top: 3rem;
        }
        
        .social-links {
            display: flex;
            justify-content: center;
            gap: 1rem;
            margin: 1rem 0;
        }
        
        .social-link {
            color: white;
            font-size: 1.5rem;
            transition: transform 0.2s var(--anim);
        }
        
        .social-link:hover {
            transform: translateY(-3px);
        }
        
        .tooltip {
            position: relative;
            display: inline-block;
        }
        
        .tooltip .tooltip-text {
            visibility: hidden;
            background-color: rgba(0,0,0,0.8);
            color: white;
            text-align: center;
            padding: 0.5rem 1rem;
            border-radius: 4px;
            position: absolute;
            z-index: 1;
            bottom: 125%;
            left: 50%;
            transform: translateX(-50%);
            opacity: 0;
            transition: opacity 0.3s;
            white-space: nowrap;
        }
        
        .tooltip:hover .tooltip-text {
            visibility: visible;
            opacity: 1;
        }
        
        @media (max-width: 768px) {
            .container {
                padding: 1rem;
            }
            
            header {
                padding: 2rem 1rem;
            }
            
            .features {
                grid-template-columns: 1fr;
            }
        }
    </style>
</head>
<body>
    <header>
        <div class="logo"><i class="fas fa-code"></i> Material HTML 编辑器</div>
        <div class="tagline">AI构建的现代化HTML编辑与预览工具</div>
    </header>
    
    <div class="container">
        <div class="card">
            <h1><i class="fas fa-star"></i> 欢迎使用 Material 编辑器!</h1>
            <p>这是一个由AI构建的现代化编程工具，帮助您轻松预览精美的网页设计。无论您是专业开发者还是办公达人，都能轻松调试你的精美设计。</p>
            
            <div class="btn-group">
                <button class="btn" onclick="showMessage()"><i class="fas fa-play"></i> 支持网页交互</button>
                <button class="btn btn-accent"><i class="fas fa-download"></i> 支持一键部署</button>
            </div>
        </div>
        
        <h2><i class="fas fa-lightbulb"></i> 核心功能</h2>
        <div class="features">
            <div class="feature-card">
                <div class="feature-icon"><i class="fas fa-paint-brush"></i></div>
                <div class="feature-title">实时预览</div>
                <p>编写代码的同时，实时查看效果，提高开发效率。</p>
            </div>
            
            <div class="feature-card">
                <div class="feature-icon"><i class="fas fa-robot"></i></div>
                <div class="feature-title">下载预览图</div>
                <p>支持自定义比例导出预览图，轻松导出精美大图。</p>
            </div>
            
            <div class="feature-card">
                <div class="feature-icon"><i class="fas fa-mobile-alt"></i></div>
                <div class="feature-title">部署网站</div>
                <p>一键部署网站，轻松将网页设计分享给他人。</p>
            </div>
        </div>
        
        <div class="demo-section">
            <h2><i class="fas fa-code"></i> 快速上手</h2>
            <p>在编辑器中编写您的HTML, CSS和JavaScript代码，预览窗口会自动更新显示效果。</p>
            <div class="code-preview">
                &lt;!-- HTML 示例 --&gt;<br>
                &lt;div class="card"&gt;<br>
                &nbsp;&nbsp;&lt;h2&gt;Hello World!&lt;/h2&gt;<br>
                &nbsp;&nbsp;&lt;p&gt;这是我的第一个项目&lt;/p&gt;<br>
                &lt;/div&gt;
            </div>
        </div>
        
        <div class="card">
            <h2><i class="fas fa-question-circle"></i> 常见问题</h2>
            <p>这是一个AI编程实践项目，网站设计与功能代码实现全部由AI生成。</p>
            <p>更多 AI 实践项目请关注 <a href="https://www.prowork.top" target="_blank">职场人的高效办公神器 <i class="fas fa-external-link-alt"></i></a></p>
        </div>
    </div>
    
    <footer>
        <p>Material HTML 编辑器 &copy; 2025 | PROWORK团队打造</p>
        <div class="social-links">
            <a href="#" class="social-link tooltip">
                <i class="fab fa-github"></i>
                <span class="tooltip-text">GitHub</span>
            </a>
            <a href="#" class="social-link tooltip">
                <i class="fab fa-twitter"></i>
                <span class="tooltip-text">Twitter</span>
            </a>
            <a href="#" class="social-link tooltip">
                <i class="fab fa-weixin"></i>
                <span class="tooltip-text">微信</span>
            </a>
        </div>
    </footer>

    <script>
        // 页面加载完成后的动画效果
        document.addEventListener('DOMContentLoaded', function() {
            const cards = document.querySelectorAll('.card, .feature-card');
            cards.forEach((card, index) => {
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                }, 100 * index);
            });
        });
        
        // 测试按钮点击事件
        function showMessage() {
            // 创建一个现代化的提示框
            const toast = document.createElement('div');
            toast.style.position = 'fixed';
            toast.style.bottom = '20px';
            toast.style.right = '20px';
            toast.style.backgroundColor = '#323232';
            toast.style.color = 'white';
            toast.style.padding = '12px 24px';
            toast.style.borderRadius = '4px';
            toast.style.boxShadow = '0 3px 6px rgba(0,0,0,0.16), 0 3px 6px rgba(0,0,0,0.23)';
            toast.style.zIndex = '1000';
            toast.style.transform = 'translateY(100px)';
            toast.style.opacity = '0';
            toast.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
            toast.innerHTML = '<i class="fas fa-check-circle" style="margin-right: 8px;"></i> JavaScript 运行成功!';
            
            document.body.appendChild(toast);
            
            // 显示提示框
            setTimeout(() => {
                toast.style.transform = 'translateY(0)';
                toast.style.opacity = '1';
            }, 100);
            
            // 3秒后隐藏
            setTimeout(() => {
                toast.style.transform = 'translateY(100px)';
                toast.style.opacity = '0';
                
                // 移除元素
                setTimeout(() => {
                    document.body.removeChild(toast);
                }, 300);
            }, 3000);
            
            console.log("测试按钮被点击");
        }
        
        console.log("Material HTML 编辑器已加载");
    </script>
</body>
</html>`;
const DEFAULT_CSS = `/* CSS (默认折叠) */
body {
    /* 预览区内的背景已在HTML的style中设置，这里可以添加更多 */
    padding: 15px;
    box-sizing: border-box; /* Better box model for padding */
}
h1 {
    border-bottom: 2px solid #1A73E8; /* Google Blue */
    padding-bottom: 5px;
    font-weight: 500; /* Material-like heading */
}
p {
    font-size: 16px; /* Material body text size */
}
`;
const DEFAULT_JS = `// JavaScript (默认折叠)
console.log("JavaScript 编辑器已准备就绪!");

document.addEventListener('DOMContentLoaded', () => {
    const pageTitle = document.querySelector('h1');
    if (pageTitle) {
        // Example of dynamic interaction
        // pageTitle.textContent += " (JS 已激活!)";
    }
});
`;

let conditionalClearDialogShown = false;

const scalePreviewModal = document.getElementById('scalePreviewModal');
const modalPreviewScaleRange = document.getElementById('modalPreviewScaleRange');
const modalScaleOutput = document.getElementById('modalScaleOutput');
const modalCanvasPreview = document.getElementById('modalCanvasPreview');
const loadingIndicator = document.querySelector('.modal-preview-area .loading-indicator');
const currentPreviewSizeSpan = document.getElementById('currentPreviewSize');
const downloadImageSizeSpan = document.getElementById('downloadImageSize');
const transparentBgCheckbox = document.getElementById('transparentBgCheckbox'); // Get checkbox

let currentModalScale = 2;
let fullResolutionCapturedCanvas = null;

function debounce(func, delay) {
    let timeout;
    return function(...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), delay);
    };
}

function initializeEditors() {
    // Load layout preferences
    loadLayoutPreferences();

    const commonOptions = {
        lineNumbers: true,
        theme: "eclipse",
        autoCloseTags: true,
        autoCloseBrackets: true,
        gutters: ["CodeMirror-linenumbers", "CodeMirror-foldgutter", "CodeMirror-lint-markers"],
        foldGutter: true,
        lint: true,
        lineWrapping: true
    };

    const userHasActiveEdits = localStorage.getItem('userHasActiveEdits') === 'true';

    let initialHTML = localStorage.getItem('editorContentHTML');
    if (userHasActiveEdits) { initialHTML = initialHTML || ""; } 
    else { initialHTML = initialHTML === null ? DEFAULT_HTML : initialHTML; } 
    
    htmlEditor = CodeMirror(document.getElementById('html-editor-container'), {
        ...commonOptions, mode: "htmlmixed", value: initialHTML, lint: { getAnnotations: CodeMirror.lint.html }
    });

    let initialCSS = localStorage.getItem('editorContentCSS');
    if (userHasActiveEdits) { initialCSS = initialCSS || ""; } 
    else { initialCSS = initialCSS === null ? DEFAULT_CSS : initialCSS; }
    
    cssEditor = CodeMirror(document.getElementById('css-editor-container'), {
        ...commonOptions, mode: "css", value: initialCSS, lint: { getAnnotations: CodeMirror.lint.css }
    });

    let initialJS = localStorage.getItem('editorContentJS');
    if (userHasActiveEdits) { initialJS = initialJS || ""; } 
    else { initialJS = initialJS === null ? DEFAULT_JS : initialJS; }
    
    jsEditor = CodeMirror(document.getElementById('js-editor-container'), {
        ...commonOptions, mode: "javascript", value: initialJS, lint: { getAnnotations: CodeMirror.lint.javascript }
    });

    const debouncedUpdatePreviewAndSave = debounce(() => {
        checkAndPromptToClearDefaults();
        updatePreview();
        saveContentToLocalStorage();
    }, 400);

    htmlEditor.on('change', debouncedUpdatePreviewAndSave);
    cssEditor.on('change', debouncedUpdatePreviewAndSave);
    jsEditor.on('change', debouncedUpdatePreviewAndSave);

    setupCollapsibleSections();
    setupResizablePanes(); // Call after collapsible sections are set up
    setupVerticalSplitter();
    setupPaneToggleButtons();
    applyLayoutPreferences(); // Apply saved layout
}

const previewFrame = document.getElementById('preview-frame');

function updatePreview() {
    if (!htmlEditor || !cssEditor || !jsEditor || !previewFrame) return;
    const htmlContent = htmlEditor.getValue();
    const cssContent = cssEditor.getValue();
    const jsContent = jsEditor.getValue();
    let finalHtml;

    // 显示加载指示器状态
    const previewPane = document.getElementById('previewPane');
    
    // 添加加载指示器（如果不存在）
    let loadingIndicator = previewPane.querySelector('.preview-loading-indicator');
    if (!loadingIndicator) {
        loadingIndicator = document.createElement('div');
        loadingIndicator.className = 'preview-loading-indicator';
        loadingIndicator.innerHTML = `
            <div class="loading-spinner"></div>
            <div class="loading-message">预览内容构建中...</div>
        `;
        previewPane.appendChild(loadingIndicator);
    }
    
    // 显示加载指示器
    loadingIndicator.classList.add('active');

    // 检查HTML内容是否包含图表代码
    const hasChartCode = htmlContent.includes('echarts') || 
                         htmlContent.includes('Chart.js') || 
                         htmlContent.includes('chart') || 
                         jsContent.includes('echarts') ||
                         jsContent.includes('chart');

    // 图表修复脚本
    const chartFixerScript = hasChartCode ? `
    <script>
        // 编辑器环境图表修复
        window.addEventListener('load', function() {
            // 检查是否有图表代码
            if (document.querySelectorAll('[id*="chart"]').length > 0 || 
                document.querySelectorAll('.chart-content, .chart-container').length > 0) {
                
                console.log('[编辑器图表修复] 检测到图表容器，开始修复');
                
                // 注入getColorForCategory函数 - 必须在所有脚本前执行
                if (typeof window.getColorForCategory === 'undefined') {
                    window.getColorForCategory = function(category) {
                        const colorMap = {
                            '上衣': '#1890ff',
                            '裤装': '#52c41a',
                            '裙装': '#f5222d',
                            '外套': '#fa8c16',
                            '配饰': '#722ed1',
                            // 通用颜色备用
                            '类别1': '#1890ff',
                            '类别2': '#52c41a',
                            '类别3': '#f5222d',
                            '类别4': '#fa8c16',
                            '类别5': '#722ed1'
                        };
                        return colorMap[category] || '#1890ff';
                    };
                    console.log('[编辑器图表修复] 已注入getColorForCategory函数');
                }
                
                // 注入其他常用函数
                if (typeof window.formatNumber === 'undefined') {
                    window.formatNumber = function(num) {
                        return num.toString().replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1,');
                    };
                }
                
                if (typeof window.formatPercent === 'undefined') {
                    window.formatPercent = function(num) {
                        return num.toFixed(2) + '%';
                    };
                }
                
                // 修复echarts.init方法
                if (window.echarts && window.echarts.init) {
                    const originalInit = window.echarts.init;
                    
                    window.echarts.init = function(dom, theme, opts) {
                        try {
                            // 检查dom是否有效
                            if (!dom || typeof dom.getAttribute !== 'function') {
                                console.log('[编辑器图表修复] 无效的DOM元素，尝试查找替代容器');
                                
                                // 尝试查找有效的图表容器
                                const containers = document.querySelectorAll('.chart-content, [id$="-chart"]');
                                if (containers && containers.length > 0) {
                                    for (let i = 0; i < containers.length; i++) {
                                        if (containers[i] && typeof containers[i].getAttribute === 'function') {
                                            console.log('[编辑器图表修复] 找到替代容器:', containers[i].id || '(无ID)');
                                            dom = containers[i];
                                            break;
                                        }
                                    }
                                }
                                
                                // 如果仍然没有找到有效容器，创建一个新的
                                if (!dom || typeof dom.getAttribute !== 'function') {
                                    console.log('[编辑器图表修复] 创建新的图表容器');
                                    dom = document.createElement('div');
                                    dom.style.width = '100%';
                                    dom.style.height = '300px';
                                    document.body.appendChild(dom);
            }
                            }
                            
                            // 调用原始init方法
                            return originalInit.call(this, dom, theme, opts);
        } catch (e) {
                            console.error('[编辑器图表修复] 初始化图表失败:', e);
                            
                            // 返回一个模拟的图表对象，避免后续错误
                            return {
                                setOption: function() { console.log('[编辑器图表修复] 模拟setOption调用'); },
                                resize: function() { console.log('[编辑器图表修复] 模拟resize调用'); },
                                dispose: function() { console.log('[编辑器图表修复] 模拟dispose调用'); },
                                getWidth: function() { return 0; },
                                getHeight: function() { return 0; },
                                getDom: function() { return null; },
                                getOption: function() { return {}; },
                                on: function() { return this; },
                                off: function() { return this; }
                            };
                        }
                    };
                    
                    console.log('[编辑器图表修复] 已修复echarts.init方法');
                }
                
                // 执行DOMContentLoaded中的代码
                setTimeout(function() {
                    const scripts = document.querySelectorAll('script:not([src])');
                    scripts.forEach(script => {
                        const content = script.textContent || '';
                        if (content.includes('DOMContentLoaded') && content.includes('echarts.init')) {
                            try {
                                console.log('[编辑器图表修复] 找到DOMContentLoaded中的图表初始化代码');
                                const match = content.match(/DOMContentLoaded[^{]*{([\\s\\S]*?)}\);/);
                                if (match && match[1]) {
                                    new Function(match[1])();
                                    console.log('[编辑器图表修复] 已执行DOMContentLoaded中的代码');
                                }
    } catch (e) {
                                console.error('[编辑器图表修复] 执行图表代码出错:', e);
                            }
                        }
                    });
                }, 500);
            }
        });
    </script>
    ` : '';

    // 构建最终HTML
    if (htmlContent.includes('<html')) {
        // 如果是完整的HTML文档
        finalHtml = htmlContent.replace('</head>', `<style>${cssContent}</style>${chartFixerScript}</head>`);
        finalHtml = finalHtml.replace('</body>', `<script>${jsContent}</script></body>`);
    } else {
        // 如果只是HTML片段
        finalHtml = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>${cssContent}</style>
            ${chartFixerScript}
        </head>
        <body>
            ${htmlContent}
            <script>${jsContent}</script>
        </body>
        </html>`;
    }

    // 更新预览
    const previewDocument = previewFrame.contentDocument || previewFrame.contentWindow.document;
    previewDocument.open();
    previewDocument.write(finalHtml);
    previewDocument.close();

    // 隐藏加载指示器
    previewFrame.onload = function() {
        loadingIndicator.classList.remove('active');
    };
}

function saveContentToLocalStorage() {
    if (!htmlEditor || !cssEditor || !jsEditor) return;
    const currentHTML = htmlEditor.getValue();
    const currentCSS = cssEditor.getValue();
    const currentJS = jsEditor.getValue();

    localStorage.setItem('editorContentHTML', currentHTML);
    localStorage.setItem('editorContentCSS', currentCSS);
    localStorage.setItem('editorContentJS', currentJS);

    if (currentHTML !== DEFAULT_HTML || currentCSS !== DEFAULT_CSS || currentJS !== DEFAULT_JS) {
        localStorage.setItem('userHasActiveEdits', 'true');
    } else {
        // Only set to false if explicitly reset by "Load Example Code"
    }
}

function checkAndPromptToClearDefaults() {
    if (conditionalClearDialogShown || !htmlEditor || !cssEditor || !jsEditor) return;
    
    // 如果正在可视化编辑模式或正在同步，跳过检测
    if (window.visualEditor && (window.visualEditor.isEditMode || window.visualEditor.isSyncing)) {
        return;
    }

    const contents = {
        html: htmlEditor.getValue(), css: cssEditor.getValue(), js: jsEditor.getValue()
    };
    const defaults = {
        html: DEFAULT_HTML, css: DEFAULT_CSS, js: DEFAULT_JS
    };
    const editorTypes = [
        { name: 'HTML', current: contents.html, defaultVal: defaults.html, instance: htmlEditor, storageKey: 'editorContentHTML' },
        { name: 'CSS', current: contents.css, defaultVal: defaults.css, instance: cssEditor, storageKey: 'editorContentCSS' },
        { name: 'JavaScript', current: contents.js, defaultVal: defaults.js, instance: jsEditor, storageKey: 'editorContentJS' }
    ];
    
    let modifiedByUserCount = 0;
    let stillDefaultList = [];

    editorTypes.forEach(editor => {
        if (editor.current !== editor.defaultVal) {
            modifiedByUserCount++;
        } else {
            stillDefaultList.push(editor);
        }
    });

    // If at least one editor is modified, and at least one other editor is still default
    if (modifiedByUserCount > 0 && stillDefaultList.length > 0 && stillDefaultList.length < editorTypes.length) {
        conditionalClearDialogShown = true;
        const defaultNames = stillDefaultList.map(e => e.name).join(' 和 ');
        if (confirm(`您的代码已修改。其他编辑器 (${defaultNames}) 仍为示例代码，是否清空它们的内容？`)) {
            stillDefaultList.forEach(editorToClear => {
                editorToClear.instance.setValue("");
                localStorage.setItem(editorToClear.storageKey, "");
            });
            // No direct call to updatePreview/saveContent here, it's handled by the onChange chain
        }
    }
}

function loadExampleCode() {
    if (htmlEditor) htmlEditor.setValue(DEFAULT_HTML);
    if (cssEditor) cssEditor.setValue(DEFAULT_CSS);
    if (jsEditor) jsEditor.setValue(DEFAULT_JS);

    localStorage.setItem('editorContentHTML', DEFAULT_HTML);
    localStorage.setItem('editorContentCSS', DEFAULT_CSS);
    localStorage.setItem('editorContentJS', DEFAULT_JS);
    localStorage.setItem('userHasActiveEdits', 'false');
    conditionalClearDialogShown = false;

    ['html', 'css', 'js'].forEach(type => {
        const section = document.getElementById(`${type}Section`);
        const container = document.getElementById(`${type}-editor-container`);
        const button = section.querySelector('.toggle-btn');
        const icon = button.querySelector('.material-icons');
        const isHtmlEditor = (type === 'html');

        section.classList.toggle('section-collapsed', !isHtmlEditor); // HTML expanded, others collapsed
        container.classList.toggle('collapsed', !isHtmlEditor);
        button.setAttribute('aria-expanded', String(isHtmlEditor));
        if (icon) {
            icon.textContent = isHtmlEditor ? 'expand_less' : 'expand_more';
            if(isHtmlEditor) icon.classList.add('rotate-icon'); else icon.classList.remove('rotate-icon');
        }
        if(window[`${type}Editor`]) window[`${type}Editor`].refresh();
    });
    
    setTimeout(() => {
        setupResizablePanes(true); // Force re-distribution of heights
        updatePreview();
    }, 50);
}

function setupCollapsibleSections() {
    document.querySelectorAll('.toggle-btn').forEach(button => {
        const targetId = button.dataset.target;
        const targetContainer = document.getElementById(targetId);
        const editorSection = document.getElementById(button.dataset.section);
        const iconElement = button.querySelector('.material-icons');

        const updateButtonState = (isColl) => {
            button.setAttribute('aria-expanded', String(!isColl));
            if (iconElement) {
                iconElement.textContent = isColl ? 'expand_more' : 'expand_less';
                if (isColl) iconElement.classList.remove('rotate-icon');
                else iconElement.classList.add('rotate-icon');
            }
        };
        
        let isInitiallyCollapsed = editorSection.classList.contains('collapsed-section');
        // HTML editor is not 'collapsed-section' by default in HTML
        if (button.dataset.editor === "htmlEditor" && !editorSection.classList.contains('section-collapsed')) {
            isInitiallyCollapsed = false;
        }
        
        targetContainer.classList.toggle('collapsed', isInitiallyCollapsed);
        updateButtonState(isInitiallyCollapsed);

        button.addEventListener('click', () => {
            const currentlyCollapsed = targetContainer.classList.toggle('collapsed');
            editorSection.classList.toggle('section-collapsed', currentlyCollapsed);
            updateButtonState(currentlyCollapsed);
            
            if (!currentlyCollapsed) {
                const editorInstanceName = button.dataset.editor;
                if (window[editorInstanceName]) {
                    setTimeout(() => { window[editorInstanceName].refresh(); }, 260);
                }
            }
            setupResizablePanes(true);
        });
    });
    
    // 设置全部折叠/展开按钮
    const toggleAllBtn = document.getElementById('toggleAllSectionsBtn');
    if (toggleAllBtn) {
        toggleAllBtn.addEventListener('click', toggleAllSections);
    }
}

// 添加全部折叠/展开功能
function toggleAllSections() {
    const sections = document.querySelectorAll('.editor-section');
    const toggleAllBtn = document.getElementById('toggleAllSectionsBtn');
    const iconElement = toggleAllBtn.querySelector('.material-icons');
    
    // 检查当前状态：如果大多数区域已折叠，则全部展开；否则全部折叠
    const collapsedCount = Array.from(sections).filter(s => s.classList.contains('section-collapsed')).length;
    const shouldExpand = collapsedCount >= sections.length / 2;
    
    // 更新按钮图标
    if (shouldExpand) {
        iconElement.textContent = 'unfold_more';
        toggleAllBtn.setAttribute('title', '展开所有代码区');
    } else {
        iconElement.textContent = 'unfold_less';
        toggleAllBtn.setAttribute('title', '折叠所有代码区');
    }
    
    // 应用到所有区域
    sections.forEach(section => {
        const sectionId = section.id;
        const toggleBtn = section.querySelector('.toggle-btn');
        const targetId = toggleBtn.dataset.target;
        const targetContainer = document.getElementById(targetId);
        const editorName = toggleBtn.dataset.editor;
        
        // 仅当当前状态与目标状态不同时才进行切换
        const isCurrentlyCollapsed = section.classList.contains('section-collapsed');
        if (isCurrentlyCollapsed === shouldExpand) {
            // 更新容器和区域状态
            targetContainer.classList.toggle('collapsed', !shouldExpand);
            section.classList.toggle('section-collapsed', !shouldExpand);
            
            // 更新按钮状态
            const btnIcon = toggleBtn.querySelector('.material-icons');
            btnIcon.textContent = !shouldExpand ? 'expand_more' : 'expand_less';
            if (!shouldExpand) btnIcon.classList.remove('rotate-icon');
            else btnIcon.classList.add('rotate-icon');
            
            // 如果是展开，刷新编辑器
            if (shouldExpand && window[editorName]) {
                setTimeout(() => { window[editorName].refresh(); }, 260);
            }
        }
    });
    
    // 重新调整面板大小
    setupResizablePanes(true);
}

function setupResizablePanes(forceRedistribute = false) {
    const editorPane = document.getElementById('editorPane');
    if (!editorPane) return; // Guard if called before pane is ready

    const sections = Array.from(editorPane.querySelectorAll('.editor-section:not(.splitter-horizontal)'));
    const splitters = Array.from(editorPane.querySelectorAll('.splitter-horizontal'));
    const editorLabelHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--editor-label-height').replace('px', '')) || 48;

    if (forceRedistribute || !editorPane.dataset.heightsInitialized) {
        const editorPaneHeight = editorPane.clientHeight;
        const splitterHeightTotal = splitters.length * (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--splitter-height').replace('px', '')) || 6);
        let availableHeightForSections = editorPaneHeight - splitterHeightTotal;
        
        let openSections = [];
        let totalCollapsedHeight = 0;
        sections.forEach(s => {
            if (s.classList.contains('section-collapsed')) {
                totalCollapsedHeight += editorLabelHeight;
                s.style.flexBasis = `${editorLabelHeight}px`;
                s.style.flexGrow = '0';
            } else {
                openSections.push(s);
            }
        });

        const heightForOpenSections = Math.max(0, availableHeightForSections - totalCollapsedHeight);
        
        if (openSections.length > 0) {
            // Assign initial flex-basis more proportionally for open sections
            const htmlSection = openSections.find(s => s.id === 'htmlSection');
            const otherOpenSections = openSections.filter(s => s.id !== 'htmlSection');

            if (htmlSection && openSections.length === 1) { // Only HTML open
                htmlSection.style.flexBasis = `${Math.max(editorLabelHeight + 50, heightForOpenSections)}px`;
                htmlSection.style.flexGrow = '1';
            } else if (htmlSection) { // HTML and others open
                // Give HTML ~60% of available space, others share the rest
                const htmlBasis = Math.max(editorLabelHeight + 50, heightForOpenSections * 0.6);
                htmlSection.style.flexBasis = `${htmlBasis}px`;
                htmlSection.style.flexGrow = '2'; // Give it more grow potential too

                const remainingHeightForOthers = heightForOpenSections - htmlBasis;
                if (otherOpenSections.length > 0) {
                    const heightPerOther = Math.max(editorLabelHeight + 50, remainingHeightForOthers / otherOpenSections.length);
                    otherOpenSections.forEach(s => {
                        s.style.flexBasis = `${heightPerOther}px`;
                        s.style.flexGrow = '1';
                    });
                }
            } else { // HTML is collapsed, other sections share equally
                const heightPerOther = Math.max(editorLabelHeight + 50, heightForOpenSections / openSections.length);
                otherOpenSections.forEach(s => {
                    s.style.flexBasis = `${heightPerOther}px`;
                    s.style.flexGrow = '1';
                });
            }
        }
        editorPane.dataset.heightsInitialized = 'true';

        setTimeout(() => {
            sections.forEach(s => {
                if (!s.classList.contains('section-collapsed')) {
                    const editorInstance = window[s.querySelector('.toggle-btn').dataset.editor];
                    if (editorInstance) editorInstance.refresh();
                }
            });
        }, 150);
    }

    splitters.forEach((splitter) => {
        // Enhanced listener management: store and remove specific function
        const splitterDragHandlerKey = `_splitterDragHandler_${splitter.id}`;
        if (splitter[splitterDragHandlerKey]) { // Remove old listener if any
            splitter.removeEventListener('mousedown', splitter[splitterDragHandlerKey]);
        }

        const mousedownHandler = (e) => {
            e.preventDefault();
            const prevSection = splitter.previousElementSibling;
            const nextSection = splitter.nextElementSibling;
            if (!prevSection || !nextSection || !prevSection.classList.contains('editor-section') || !nextSection.classList.contains('editor-section')) return;

            const prevSectionInitialHeight = prevSection.offsetHeight;
            const nextSectionInitialHeight = nextSection.offsetHeight;
            const startY = e.clientY;

            const onMouseMove = (moveEvent) => {
                moveEvent.preventDefault();
                const deltaY = moveEvent.clientY - startY;
                let newPrevHeight = prevSectionInitialHeight + deltaY;
                let newNextHeight = nextSectionInitialHeight - deltaY;

                const minPrev = prevSection.classList.contains('section-collapsed') ? editorLabelHeight : editorLabelHeight + 30;
                const minNext = nextSection.classList.contains('section-collapsed') ? editorLabelHeight : editorLabelHeight + 30;

                if (newPrevHeight < minPrev) {
                    newPrevHeight = minPrev;
                    newNextHeight = (prevSectionInitialHeight + nextSectionInitialHeight) - newPrevHeight;
                }
                if (newNextHeight < minNext) {
                    newNextHeight = minNext;
                    newPrevHeight = (prevSectionInitialHeight + nextSectionInitialHeight) - newNextHeight;
                }
                if (newPrevHeight < minPrev) newPrevHeight = minPrev;
                if (newNextHeight < minNext) newNextHeight = minNext;

                prevSection.style.flexBasis = `${newPrevHeight}px`; prevSection.style.flexGrow = '0';
                nextSection.style.flexBasis = `${newNextHeight}px`; nextSection.style.flexGrow = '0';

                const prevEditorName = prevSection.querySelector('.toggle-btn').dataset.editor;
                const nextEditorName = nextSection.querySelector('.toggle-btn').dataset.editor;
                if (window[prevEditorName] && !prevSection.classList.contains('section-collapsed')) window[prevEditorName].refresh();
                if (window[nextEditorName] && !nextSection.classList.contains('section-collapsed')) window[nextEditorName].refresh();
            };

            const onMouseUp = () => {
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('mouseup', onMouseUp);
                sections.forEach(s => { // Restore grow factor
                    if (!s.classList.contains('section-collapsed')) {
                        s.style.flexGrow = (s.id === 'htmlSection' && sections.filter(sec => !sec.classList.contains('section-collapsed')).length <=2) ? '2': '1';
                    } else { s.style.flexGrow = '0'; }
                });
            };
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
        };
        splitter.addEventListener('mousedown', mousedownHandler);
        splitter[splitterDragHandlerKey] = mousedownHandler; // Store for potential removal
    });
}

// --- Download Functions ---
function downloadCode(type) {
    let content, filename, mimeType;
    const editors = { html: htmlEditor, css: cssEditor, js: jsEditor };
    const editorInstance = editors[type];
    content = editorInstance ? editorInstance.getValue() : (type === 'html' ? DEFAULT_HTML : (type === 'css' ? DEFAULT_CSS : DEFAULT_JS));
    switch (type) {
        case 'html': filename = 'index.html'; mimeType = 'text/html'; break;
        case 'css': filename = 'style.css'; mimeType = 'text/css'; break;
        case 'js': filename = 'script.js'; mimeType = 'application/javascript'; break;
        default: return;
    }
    const blob = new Blob([content], { type: mimeType });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
}
function downloadAllCode() {
    if (typeof JSZip === 'undefined') { alert('JSZip library not loaded.'); return; }
    const zip = new JSZip();
    zip.file("index.html", htmlEditor ? htmlEditor.getValue() : DEFAULT_HTML);
    zip.file("style.css", cssEditor ? cssEditor.getValue() : DEFAULT_CSS);
    zip.file("script.js", jsEditor ? jsEditor.getValue() : DEFAULT_JS);
    zip.generateAsync({ type: "blob" }).then(function(content) {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(content);
        link.download = 'code_project.zip';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);
    });
}

// --- Scaled Image Download Modal Functions ---
function openScalePreviewModal() {
    currentModalScale = parseFloat(modalPreviewScaleRange.value) || 2;
    updateScaleOutput(currentModalScale);
    modalPreviewScaleRange.value = currentModalScale;
    scalePreviewModal.style.display = 'flex';
    setTimeout(() => { scalePreviewModal.classList.add('active'); }, 10);
    renderModalPreview(currentModalScale);
}
function closeScalePreviewModal() {
    scalePreviewModal.classList.remove('active');
    setTimeout(() => {
        scalePreviewModal.style.display = 'none';
        const ctx = modalCanvasPreview.getContext('2d');
        ctx.clearRect(0, 0, modalCanvasPreview.width, modalCanvasPreview.height);
        modalCanvasPreview.width = 10; modalCanvasPreview.height = 10;
        if(loadingIndicator) loadingIndicator.style.display = 'none';
        if(currentPreviewSizeSpan) currentPreviewSizeSpan.textContent = "---";
        if(downloadImageSizeSpan) downloadImageSizeSpan.textContent = "---";
        fullResolutionCapturedCanvas = null;
    }, 250);
}
function updateScaleOutput(value) {
    currentModalScale = parseFloat(value);
    if (modalScaleOutput) modalScaleOutput.textContent = parseFloat(value).toFixed(1);
    const previewDocElement = previewFrame.contentWindow.document.documentElement;
    if (previewDocElement) {
        const baseWidth = previewDocElement.scrollWidth;
        const baseHeight = previewDocElement.scrollHeight;
        if(downloadImageSizeSpan) downloadImageSizeSpan.textContent = `${Math.round(baseWidth * currentModalScale)}px × ${Math.round(baseHeight * currentModalScale)}px`;
    } else if(downloadImageSizeSpan) {
        downloadImageSizeSpan.textContent = `(按 ${currentModalScale.toFixed(1)}x 比例计算)`;
    }
}
const debouncedRenderModalPreview = debounce(renderModalPreview, 400);
if(modalPreviewScaleRange) { // Add event listeners only if element exists
    modalPreviewScaleRange.addEventListener('input', (event) => {
        updateScaleOutput(event.target.value);
    });
    modalPreviewScaleRange.addEventListener('change', (event) => {
        debouncedRenderModalPreview(event.target.value);
    });
}
if(transparentBgCheckbox) { // Add event listener for checkbox
    transparentBgCheckbox.addEventListener('change', () => {
        if(modalPreviewScaleRange) renderModalPreview(modalPreviewScaleRange.value);
    });
}


async function renderModalPreview(scaleValue) {
    const scale = parseFloat(scaleValue) || 1;
    const previewContentDoc = previewFrame.contentWindow.document;
    const useTransparentBackground = transparentBgCheckbox && transparentBgCheckbox.checked;

    if (!previewContentDoc || !previewContentDoc.documentElement || typeof html2canvas === 'undefined') {
        alert('预览内容无法访问或html2canvas库未加载。');
        if(loadingIndicator) loadingIndicator.style.display = 'none'; return;
    }
    if(loadingIndicator) loadingIndicator.style.display = 'block';
    if(modalCanvasPreview) modalCanvasPreview.style.display = 'none';
    try {
        const scrollX = previewContentDoc.defaultView.pageXOffset;
        const scrollY = previewContentDoc.defaultView.pageYOffset;
        const html2canvasOptions = {
            allowTaint: true, useCORS: true, logging: false,
            scale: scale,
            width: previewContentDoc.documentElement.scrollWidth,
            height: previewContentDoc.documentElement.scrollHeight,
            windowWidth: previewContentDoc.documentElement.scrollWidth,
            windowHeight: previewContentDoc.documentElement.scrollHeight,
            x: scrollX, y: scrollY,
            backgroundColor: useTransparentBackground ? null : "#ffffff"
        };
        const capturedCanvas = await html2canvas(previewContentDoc.documentElement, html2canvasOptions);
        fullResolutionCapturedCanvas = capturedCanvas;
        const modalCtx = modalCanvasPreview.getContext('2d');
        const previewArea = document.querySelector('.modal-preview-area');
        if (!previewArea) { if(loadingIndicator) loadingIndicator.style.display = 'none'; return; }
        const previewAreaWidth = previewArea.clientWidth - 2;
        const previewAreaHeight = previewArea.clientHeight - 2;
        const aspectRatio = capturedCanvas.width / capturedCanvas.height;
        let displayWidth = previewAreaWidth;
        let displayHeight = displayWidth / aspectRatio;
        if (displayHeight > previewAreaHeight && previewAreaHeight > 0) {
            displayHeight = previewAreaHeight; displayWidth = displayHeight * aspectRatio;
        }
        if (displayWidth > previewAreaWidth && previewAreaWidth > 0) {
            displayWidth = previewAreaWidth; displayHeight = displayWidth / aspectRatio;
        }
        modalCanvasPreview.width = Math.max(1, displayWidth);
        modalCanvasPreview.height = Math.max(1, displayHeight);
        modalCtx.clearRect(0, 0, modalCanvasPreview.width, modalCanvasPreview.height);
        modalCtx.drawImage(capturedCanvas, 0, 0, modalCanvasPreview.width, modalCanvasPreview.height);
        if(modalCanvasPreview) modalCanvasPreview.style.display = 'block';
        if(currentPreviewSizeSpan) currentPreviewSizeSpan.textContent = `${Math.round(displayWidth)}px × ${Math.round(displayHeight)}px`;
        if(downloadImageSizeSpan) downloadImageSizeSpan.textContent = `${capturedCanvas.width}px × ${capturedCanvas.height}px (按 ${scale.toFixed(1)}x)`;
    } catch (error) {
        console.error('Error rendering modal preview:', error);
        alert('生成预览图失败，请查看控制台。');
        if(currentPreviewSizeSpan) currentPreviewSizeSpan.textContent = "错误";
        if(downloadImageSizeSpan) downloadImageSizeSpan.textContent = "错误";
    } finally {
        if(loadingIndicator) loadingIndicator.style.display = 'none';
    }
}
function downloadScaledImageFromModal() {
    if (fullResolutionCapturedCanvas) {
        const link = document.createElement('a');
        link.download = `preview_scaled_${currentModalScale.toFixed(1)}x${transparentBgCheckbox.checked ? '_transparent' : ''}.png`;
        link.href = fullResolutionCapturedCanvas.toDataURL('image/png');
        link.click();
        closeScalePreviewModal();
    } else {
        alert('没有可供下载的预览图。请先在对话框中调整比例并等待预览生成。');
    }
}

// --- Beautify Functions ---
function beautifyHTML() { if (typeof html_beautify !== 'undefined' && htmlEditor) { htmlEditor.setValue(html_beautify(htmlEditor.getValue(), { indent_size: 2, space_in_empty_paren: true, wrap_line_length: 0 })); } else { alert('HTML美化库或编辑器未加载！'); }}
function beautifyCSS() { if (typeof css_beautify !== 'undefined' && cssEditor) { cssEditor.setValue(css_beautify(cssEditor.getValue(), { indent_size: 2 })); } else { alert('CSS美化库或编辑器未加载！'); }}
function beautifyJS() { if (typeof js_beautify !== 'undefined' && jsEditor) { jsEditor.setValue(js_beautify(jsEditor.getValue(), { indent_size: 2, space_in_empty_paren: true })); } else { alert('JavaScript美化库或编辑器未加载！'); }}

function loadLayoutPreferences() {
    const savedLayout = localStorage.getItem('layoutPreferences');
    if (savedLayout) {
        try {
            const parsed = JSON.parse(savedLayout);
            layoutPreferences = {
                ...layoutPreferences, // Default values
                ...parsed // Override with saved values
            };
        } catch (e) {
            console.error('Error parsing saved layout preferences:', e);
        }
    }
}

function saveLayoutPreferences() {
    localStorage.setItem('layoutPreferences', JSON.stringify(layoutPreferences));
}

function applyLayoutPreferences() {
    const container = document.querySelector('.container');
    const editorPane = document.getElementById('editorPane');
    const previewPane = document.getElementById('previewPane');
    
    // 不在移动视图下应用
    if (window.innerWidth <= 900) return;
    
    // 应用折叠状态 - 只应用到编辑区
    if (layoutPreferences.editorCollapsed) {
        editorPane.classList.add('collapsed');
        
        // 更新按钮图标
        const toggleBtn = editorPane.querySelector('.toggle-pane-btn');
        if (toggleBtn) {
            const iconElement = toggleBtn.querySelector('.material-icons');
            if (iconElement) {
                iconElement.textContent = 'chevron_right';
            }
        }
        
        // 预览区占据剩余空间
        previewPane.style.width = `calc(100% - var(--pane-collapsed-width))`;
    } else {
        editorPane.classList.remove('collapsed');
        
        // 更新按钮图标
        const toggleBtn = editorPane.querySelector('.toggle-pane-btn');
        if (toggleBtn) {
            const iconElement = toggleBtn.querySelector('.material-icons');
            if (iconElement) {
                iconElement.textContent = 'chevron_left';
            }
        }
        
        // 应用宽度
        editorPane.style.width = `${layoutPreferences.editorWidth}%`;
        previewPane.style.width = `${layoutPreferences.previewWidth}%`;
    }
    
    // 刷新编辑器
    setTimeout(() => {
        if (htmlEditor) htmlEditor.refresh();
        if (cssEditor) cssEditor.refresh();
        if (jsEditor) jsEditor.refresh();
    }, 300);
}

function setupPaneToggleButtons() {
    document.querySelectorAll('.toggle-pane-btn').forEach(button => {
        const targetId = button.dataset.target;
        const targetPane = document.getElementById(targetId);
        
        if (!targetPane) return;
        
        button.addEventListener('click', () => {
            const isEditor = targetId === 'editorPane';
            // 只有编辑区可以折叠
            if (isEditor) {
                // 检查当前状态
                const isCurrentlyCollapsed = targetPane.classList.contains('collapsed');
                
                // 如果已经折叠，则展开
                if (isCurrentlyCollapsed) {
                    targetPane.classList.remove('collapsed');
                    layoutPreferences.editorCollapsed = false;
                    
                    // 恢复之前的宽度
                    targetPane.style.width = `${layoutPreferences.editorWidth}%`;
                    document.getElementById('previewPane').style.width = `${layoutPreferences.previewWidth}%`;
                    
                    // 更新按钮图标
                    const iconElement = button.querySelector('.material-icons');
                    iconElement.textContent = 'chevron_left';
                } 
                // 如果展开，则折叠
                else {
                    targetPane.classList.add('collapsed');
                    layoutPreferences.editorCollapsed = true;
                    
                    // 预览区占据剩余空间
                    document.getElementById('previewPane').style.width = `calc(100% - var(--pane-collapsed-width))`;
                    
                    // 更新按钮图标
                    const iconElement = button.querySelector('.material-icons');
                    iconElement.textContent = 'chevron_right';
                }
                
                // 保存布局偏好
                saveLayoutPreferences();
                
                // 刷新编辑器
                setTimeout(() => {
                    if (htmlEditor) htmlEditor.refresh();
                    if (cssEditor) cssEditor.refresh();
                    if (jsEditor) jsEditor.refresh();
                }, 300);
            }
        });
    });
}

function setupVerticalSplitter() {
    const splitter = document.getElementById('verticalSplitter');
    if (!splitter) return;
    
    const container = document.querySelector('.container');
    const editorPane = document.getElementById('editorPane');
    const previewPane = document.getElementById('previewPane');
    
    // 添加拖动指示样式
    splitter.addEventListener('mousedown', (e) => {
        e.preventDefault();
        
        // Skip if either pane is collapsed
        if (editorPane.classList.contains('collapsed') || previewPane.classList.contains('collapsed')) {
            return;
        }
        
        // 设置拖动状态
        isDragging = true;
        document.body.classList.add('resizing');
        splitter.classList.add('active');
        
        const startX = e.clientX;
        const containerWidth = container.offsetWidth;
        const initialEditorWidth = editorPane.offsetWidth;
        const initialPreviewWidth = previewPane.offsetWidth;
        
        // 创建性能优化的移动处理函数
        const onMouseMove = (moveEvent) => {
            if (!isDragging) return;
            moveEvent.preventDefault();
            
            // 使用requestAnimationFrame和时间节流来优化渲染
            const now = Date.now();
            if (now - lastRenderTime < RENDER_THROTTLE) return;
            lastRenderTime = now;
            
            requestAnimationFrame(() => {
                if (!isDragging) return;
                
                const deltaX = moveEvent.clientX - startX;
                const newEditorWidth = Math.max(200, initialEditorWidth + deltaX);
                const newPreviewWidth = Math.max(200, containerWidth - newEditorWidth - splitter.offsetWidth);
                
                // Calculate percentages
                const editorPercent = (newEditorWidth / containerWidth) * 100;
                const previewPercent = (newPreviewWidth / containerWidth) * 100;
                
                // Don't allow either pane to get too small (less than 15%)
                if (editorPercent < 15 || previewPercent < 15) return;
                
                // 使用transform而不是直接修改width以提高性能
                editorPane.style.width = `${editorPercent}%`;
                previewPane.style.width = `${previewPercent}%`;
                
                // 存储当前宽度比例
                layoutPreferences.editorWidth = editorPercent;
                layoutPreferences.previewWidth = previewPercent;
            });
        };
        
        const onMouseUp = () => {
            // 清除拖动状态
            isDragging = false;
            document.body.classList.remove('resizing');
            splitter.classList.remove('active');
            
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
            
            // 拖动结束后刷新编辑器
            if (htmlEditor) htmlEditor.refresh();
            if (cssEditor && !document.getElementById('css-editor-container').classList.contains('collapsed')) {
                cssEditor.refresh();
            }
            if (jsEditor && !document.getElementById('js-editor-container').classList.contains('collapsed')) {
                jsEditor.refresh();
            }
            
            // Save preferences
            saveLayoutPreferences();
        };
        
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    });
    
    // 添加触摸支持
    splitter.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1) return;
        e.preventDefault();
        
        // Skip if either pane is collapsed
        if (editorPane.classList.contains('collapsed') || previewPane.classList.contains('collapsed')) {
            return;
        }
        
        // 设置拖动状态
        isDragging = true;
        document.body.classList.add('resizing');
        splitter.classList.add('active');
        
        const touch = e.touches[0];
        const startX = touch.clientX;
        const containerWidth = container.offsetWidth;
        const initialEditorWidth = editorPane.offsetWidth;
        const initialPreviewWidth = previewPane.offsetWidth;
        
        const onTouchMove = (moveEvent) => {
            if (!isDragging || moveEvent.touches.length !== 1) return;
            
            // 使用requestAnimationFrame和时间节流来优化渲染
            const now = Date.now();
            if (now - lastRenderTime < RENDER_THROTTLE) return;
            lastRenderTime = now;
            
            requestAnimationFrame(() => {
                if (!isDragging) return;
                
                const touch = moveEvent.touches[0];
                const deltaX = touch.clientX - startX;
                const newEditorWidth = Math.max(200, initialEditorWidth + deltaX);
                const newPreviewWidth = Math.max(200, containerWidth - newEditorWidth - splitter.offsetWidth);
                
                // Calculate percentages
                const editorPercent = (newEditorWidth / containerWidth) * 100;
                const previewPercent = (newPreviewWidth / containerWidth) * 100;
                
                // Don't allow either pane to get too small (less than 15%)
                if (editorPercent < 15 || previewPercent < 15) return;
                
                // 使用transform而不是直接修改width以提高性能
                editorPane.style.width = `${editorPercent}%`;
                previewPane.style.width = `${previewPercent}%`;
                
                // 存储当前宽度比例
                layoutPreferences.editorWidth = editorPercent;
                layoutPreferences.previewWidth = previewPercent;
            });
        };
        
        const onTouchEnd = () => {
            // 清除拖动状态
            isDragging = false;
            document.body.classList.remove('resizing');
            splitter.classList.remove('active');
            
            document.removeEventListener('touchmove', onTouchMove);
            document.removeEventListener('touchend', onTouchEnd);
            
            // 拖动结束后刷新编辑器
            if (htmlEditor) htmlEditor.refresh();
            if (cssEditor && !document.getElementById('css-editor-container').classList.contains('collapsed')) {
                cssEditor.refresh();
            }
            if (jsEditor && !document.getElementById('js-editor-container').classList.contains('collapsed')) {
                jsEditor.refresh();
            }
            
            // Save preferences
            saveLayoutPreferences();
        };
        
        document.addEventListener('touchmove', onTouchMove, { passive: false });
        document.addEventListener('touchend', onTouchEnd);
    });
}

// --- Visual Editor Implementation ---
class VisualEditor {
    constructor() {
        this.isEditMode = false;
        this.observer = null;
        this.previewDoc = null;
        this.originalHTML = '';
        this.editModeStyles = '';
        this.draggedElement = null;
        this.dragPlaceholder = null;
        this.selectedImage = null;
        this.imageOverlay = null;
        this.contextMenu = null;
        this.isImageEditActive = false; // 新增：图片编辑激活状态
        this.globalClickHandler = null; // 新增：全局点击处理器
        this.hasUnsavedChanges = false;
        this.isSyncing = false;
        this.setupEditModeStyles();
    }
    
    setupEditModeStyles() {
        this.editModeStyles = `
            <style id="visual-edit-styles">
                /* 只对可编辑元素应用编辑样式，不影响全局 */
                [data-editable]:hover { 
                    outline: 1px dashed #1A73E8 !important; 
                    outline-offset: 2px !important;
                    transition: outline 0.2s ease !important;
                }
                [contenteditable="true"] {
                    min-height: 20px !important;
                    outline: 2px solid #1A73E8 !important;
                    outline-offset: 2px !important;
                    background-color: rgba(26, 115, 232, 0.05) !important;
                    cursor: text !important;
                }
                [contenteditable="true"]:focus {
                    outline: 2px solid #1A73E8 !important;
                    outline-offset: 2px !important;
                    background-color: rgba(26, 115, 232, 0.1) !important;
                }
                img[data-editable], video[data-editable], iframe[data-editable] {
                    cursor: pointer !important;
                    border: 2px solid transparent !important;
                    transition: border 0.2s ease !important;
                }
                img[data-editable]:hover, video[data-editable]:hover, iframe[data-editable]:hover {
                    border: 2px solid #1A73E8 !important;
                }
                .visual-edit-selected {
                    outline: 2px solid #1A73E8 !important;
                    outline-offset: 2px !important;
                }
                /* 编辑模式指示器 */
                body::before {
                    content: "✏️ 编辑模式";
                    position: fixed;
                    top: 10px;
                    left: 10px;
                    background: rgba(26, 115, 232, 0.9);
                    color: white;
                    padding: 4px 8px;
                    border-radius: 4px;
                    font-size: 12px;
                    z-index: 9999;
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                }
            </style>
        `;
    }
    
    toggleEditMode() {
        if (!this.isEditMode) {
            this.enableEditMode();
        } else {
            this.saveAndDisableEditMode();
        }
    }
    
    saveAndDisableEditMode() {
        // 保存更改到代码区
        this.syncToCode();
        
        // 重置未保存状态
        this.hasUnsavedChanges = false;
        
        // 退出编辑模式
        this.disableEditMode();
    }
    
    enableEditMode() {
        const previewPane = document.getElementById('previewPane');
        const previewFrame = document.getElementById('preview-frame');
        
        if (!previewFrame.contentDocument) {
            alert('预览内容还未加载完成，请稍后再试');
            return;
        }
        
        this.previewDoc = previewFrame.contentDocument;
        this.originalHTML = htmlEditor.getValue();
        this.hasUnsavedChanges = false;
        
        // 禁用预览区的JavaScript
        this.disablePreviewJS();
        
        // 添加编辑模式样式
        previewPane.classList.add('edit-mode');
        
        // 注入编辑样式到预览文档
        const head = this.previewDoc.head;
        head.insertAdjacentHTML('beforeend', this.editModeStyles);
        
        // 使元素可编辑
        this.makeElementsEditable();
        
        // 添加事件监听
        this.addEventListeners();
        
        // 开始监听DOM变化
        this.startObserver();
        
        // 更新按钮状态
        this.updateEditButton(true);
        
        this.isEditMode = true;
        
        // 显示提示信息
        this.showEditTips();
    }
    
    disableEditMode() {
        const previewPane = document.getElementById('previewPane');
        
        // 退出图片编辑状态
        this.deactivateImageEdit();
        
        // 恢复JavaScript功能
        this.enablePreviewJS();
        
        // 移除编辑模式样式
        previewPane.classList.remove('edit-mode');
        
        // 移除编辑样式
        const editStyles = this.previewDoc.getElementById('visual-edit-styles');
        if (editStyles) editStyles.remove();
        
        // 移除contenteditable属性
        this.removeEditableAttributes();
        
        // 停止监听
        this.stopObserver();
        
        // 移除事件监听
        this.removeEventListeners();
        
        // 更新按钮状态
        this.updateEditButton(false);
        
        this.isEditMode = false;
    }
    
    makeElementsEditable() {
        // 使文本元素可编辑
        const textElements = this.previewDoc.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, div:not([data-no-edit]), a, li, td, th');
        textElements.forEach(el => {
            // 跳过包含其他元素的容器
            if (el.children.length === 0 || this.isTextOnlyContainer(el)) {
                el.setAttribute('contenteditable', 'true');
                el.setAttribute('data-editable', 'text');
                // 移除自动同步，改为手动保存
                // el.addEventListener('blur', () => this.syncToCode());
            } else {
                // 对于容器元素，只添加可视化标记，不设置contenteditable
                el.setAttribute('data-editable', 'container');
            }
        });
        
        // 为图片添加可编辑标记
        const images = this.previewDoc.querySelectorAll('img');
        images.forEach(img => {
            img.setAttribute('data-editable', 'image');
        });
        
        // 为所有可移动元素添加拖放功能
        this.setupDragAndDrop();
        
        // 为图片添加高级编辑功能
        this.setupImageEditing();
        
        // 设置键盘快捷键
        this.setupKeyboardShortcuts();
        
        // 在iframe中也设置visualEditor引用
        this.previewDoc.defaultView.visualEditor = this;
        
        // 添加图片上传区域
        this.addImageUploadArea();
    }
    
    isTextOnlyContainer(element) {
        // 检查元素是否只包含文本和内联元素
        const inlineElements = ['span', 'a', 'strong', 'em', 'b', 'i', 'code', 'small'];
        return Array.from(element.children).every(child => 
            inlineElements.includes(child.tagName.toLowerCase())
        );
    }
    
    removeEditableAttributes() {
        const editableElements = this.previewDoc.querySelectorAll('[contenteditable="true"]');
        editableElements.forEach(el => {
            el.removeAttribute('contenteditable');
        });
        
        // 移除编辑标记
        const markedElements = this.previewDoc.querySelectorAll('[data-editable]');
        markedElements.forEach(el => {
            el.removeAttribute('data-editable');
        });
    }
    
    addEventListeners() {
        // 添加选择监听
        this.previewDoc.addEventListener('click', this.handleElementSelection.bind(this));
        this.previewDoc.addEventListener('keydown', this.handleKeyDown.bind(this));
    }
    
    removeEventListeners() {
        this.previewDoc.removeEventListener('click', this.handleElementSelection.bind(this));
        this.previewDoc.removeEventListener('keydown', this.handleKeyDown.bind(this));
    }
    
    handleElementSelection(e) {
        // 移除之前的选择
        const previousSelected = this.previewDoc.querySelector('.visual-edit-selected');
        if (previousSelected) {
            previousSelected.classList.remove('visual-edit-selected');
        }
        
        // 选择当前元素
        if (e.target && e.target !== this.previewDoc.body) {
            e.target.classList.add('visual-edit-selected');
            this.selectedElement = e.target;
            this.updateToolbar(e.target);
        }
    }
    
    handleImageClick(e) {
        e.preventDefault();
        const newSrc = prompt('请输入新的图片URL:', e.target.src);
        if (newSrc && newSrc !== e.target.src) {
            e.target.src = newSrc;
            // 标记为有未保存的更改
            this.hasUnsavedChanges = true;
            this.updateSaveButtonState();
        }
    }
    
    handleKeyDown(e) {
        // Ctrl+S 保存
        if (e.ctrlKey && e.key === 's') {
            e.preventDefault();
            this.saveChanges();
        }
        
        // ESC 退出编辑模式
        if (e.key === 'Escape') {
            this.disableEditMode();
        }
    }
    
    startObserver() {
        this.observer = new MutationObserver((mutations) => {
            // 只监听变化，不自动同步，等待用户点击保存
            const significantChanges = mutations.filter(mutation => {
                // 忽略样式变化和临时属性变化
                if (mutation.type === 'attributes') {
                    const attrName = mutation.attributeName;
                    return !['style', 'class', 'data-editable'].includes(attrName);
                }
                return true;
            });
            
            if (significantChanges.length > 0) {
                // 标记有未保存的变化
                this.hasUnsavedChanges = true;
                this.updateSaveButtonState();
            }
        });
        
        this.observer.observe(this.previewDoc.body, {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeOldValue: true,
            characterDataOldValue: true
        });
    }
    
    stopObserver() {
        if (this.observer) {
            this.observer.disconnect();
            this.observer = null;
        }
    }
    
    syncToCode() {
        if (!this.isEditMode || !this.previewDoc) {
            console.log('同步跳过: 不在编辑模式或预览文档不存在');
            return;
        }
        
        try {
            // 获取当前HTML编辑器的内容
            const currentHTML = htmlEditor.getValue();
            console.log('当前HTML长度:', currentHTML.length);
            
            // 确保有DOCTYPE声明
            let baseHTML = currentHTML;
            if (!baseHTML.includes('<!DOCTYPE')) {
                baseHTML = '<!DOCTYPE html>\n' + baseHTML;
            }
            
            // 创建一个临时文档来解析原始HTML
            const parser = new DOMParser();
            const originalDoc = parser.parseFromString(baseHTML, 'text/html');
            
            // 检查解析是否成功
            if (!originalDoc || !originalDoc.body) {
                console.error('HTML解析失败，无法同步');
                return;
            }
            
            // 创建预览文档的干净副本
            const cleanPreviewDoc = this.previewDoc.cloneNode(true);
            this.cleanupForSync(cleanPreviewDoc);
            
            // 只替换body内容，保留head部分
            const newBodyHTML = this.extractBodyContent(cleanPreviewDoc);
            console.log('新的body内容长度:', newBodyHTML.length);
            
            // 保留原始body的class和其他属性
            const originalBodyAttrs = {};
            if (originalDoc.body.hasAttributes()) {
                for (let attr of originalDoc.body.attributes) {
                    originalBodyAttrs[attr.name] = attr.value;
                }
            }
            
            // 更新body内容
            originalDoc.body.innerHTML = newBodyHTML;
            
            // 恢复body属性
            for (let [name, value] of Object.entries(originalBodyAttrs)) {
                originalDoc.body.setAttribute(name, value);
            }
            
            // 生成完整的HTML文档
            let newHTML = originalDoc.documentElement.outerHTML;
            
            // 确保有DOCTYPE
            if (!newHTML.startsWith('<!DOCTYPE')) {
                newHTML = '<!DOCTYPE html>\n' + newHTML;
            }
            
            console.log('生成的新HTML长度:', newHTML.length);
            
            // 更新代码编辑器（静默更新，避免触发预览更新）
            if (newHTML !== currentHTML) {
                console.log('HTML有变化，开始同步');
                
                // 暂时标记为编辑模式，防止触发内容检测
                this.isSyncing = true;
                
                const currentCursor = htmlEditor.getCursor();
                htmlEditor.setValue(newHTML);
                
                // 尝试恢复光标位置
                try {
                    htmlEditor.setCursor(currentCursor);
                } catch (e) {
                    console.log('光标位置恢复失败，设置到开头');
                    htmlEditor.setCursor(0, 0);
                }
                
                // 短暂延迟后重置标记
                setTimeout(() => {
                    this.isSyncing = false;
                    console.log('同步完成');
                }, 200);
            } else {
                console.log('HTML无变化，跳过同步');
            }
        } catch (error) {
            console.error('同步到代码区失败:', error);
            console.error('错误堆栈:', error.stack);
            
            // 重置同步标记
            this.isSyncing = false;
        }
    }
    
    cleanupForSync(doc) {
        // 移除编辑相关的样式
        const editStyles = doc.getElementById('visual-edit-styles');
        if (editStyles) editStyles.remove();
        
        // 移除图片上传区域
        const uploadAreas = doc.querySelectorAll('.image-upload-area');
        uploadAreas.forEach(area => area.remove());
        
        // 移除空的script标签
        const emptyScripts = doc.querySelectorAll('script:empty');
        emptyScripts.forEach(script => script.remove());
        
        // 移除所有编辑相关属性
        const elementsWithEditAttrs = doc.querySelectorAll('[contenteditable], [data-editable], [draggable="true"]');
        elementsWithEditAttrs.forEach(el => {
            el.removeAttribute('contenteditable');
            el.removeAttribute('data-editable');
            // 只移除我们添加的draggable属性，保留原本就有的
            if (el.getAttribute('draggable') === 'true' && !el.hasAttribute('data-original-draggable')) {
                el.removeAttribute('draggable');
            }
        });
        
        // 移除选择状态和覆盖层
        const visualElements = doc.querySelectorAll('.visual-edit-selected, .image-edit-overlay, .image-edit-menu');
        visualElements.forEach(el => {
            if (el.classList.contains('visual-edit-selected')) {
                el.classList.remove('visual-edit-selected');
            } else {
                el.remove();
            }
        });
        
        // 移除编辑模式添加的内联样式
        const styledElements = doc.querySelectorAll('[style]');
        styledElements.forEach(el => {
            const style = el.getAttribute('style');
            if (style) {
                const cleanStyle = style
                    .replace(/outline[^;]*;?/g, '')
                    .replace(/cursor[^;]*;?/g, '')
                    .replace(/background-color:\s*rgba\(26,\s*115,\s*232[^)]*\)[^;]*;?/g, '')
                    .replace(/border[^;]*rgba\(26,\s*115,\s*232[^)]*\)[^;]*;?/g, '')
                    .replace(/;+/g, ';')
                    .replace(/^;|;$/g, '')
                    .trim();
                
                if (cleanStyle) {
                    el.setAttribute('style', cleanStyle);
                } else {
                    el.removeAttribute('style');
                }
            }
        });
    }
    
    extractBodyContent(doc) {
        // 只提取body内部的内容，不包括body标签本身
        const body = doc.body;
        return body.innerHTML;
    }
    
    extractCleanHTML(doc) {
        // 提取完整的HTML文档结构（保留原方法作为备用）
        return doc.documentElement.outerHTML;
    }
    
    updateEditButton(isEditMode) {
        const editBtn = document.getElementById('toggleEditModeBtn');
        const editIcon = document.getElementById('editModeIcon');
        const editText = document.getElementById('editModeText');
        
        if (isEditMode) {
            editBtn.classList.add('edit-mode');
            editBtn.classList.remove('loading');
            editIcon.textContent = 'save';
            editText.textContent = '保存';
            editBtn.setAttribute('title', '保存编辑内容并退出编辑模式');
        } else {
            editBtn.classList.remove('edit-mode', 'loading', 'has-changes');
            editIcon.textContent = 'edit';
            editText.textContent = '编辑';
            editBtn.setAttribute('title', '进入可视化编辑模式');
        }
    }
    
    updateSaveButtonState() {
        const editBtn = document.getElementById('toggleEditModeBtn');
        if (this.isEditMode && this.hasUnsavedChanges) {
            editBtn.classList.add('has-changes');
        } else {
            editBtn.classList.remove('has-changes');
        }
    }
    
    disablePreviewJS() {
        // 禁用预览区的所有JavaScript功能
        if (!this.previewDoc) return;
        
        // 保存原始事件监听器状态
        this.originalEventListeners = new Map();
        
        // 禁用所有script标签
        const scripts = this.previewDoc.querySelectorAll('script');
        scripts.forEach((script, index) => {
            script.setAttribute('data-disabled', 'true');
            script.type = 'text/disabled';
        });
        
        // 禁用所有事件监听器
        const elementsWithEvents = this.previewDoc.querySelectorAll('[onclick], [onmouseover], [onmouseout], [onchange], [onfocus], [onblur]');
        elementsWithEvents.forEach(el => {
            // 保存原始事件属性
            const events = {};
            ['onclick', 'onmouseover', 'onmouseout', 'onchange', 'onfocus', 'onblur'].forEach(event => {
                if (el.hasAttribute(event)) {
                    events[event] = el.getAttribute(event);
                    el.removeAttribute(event);
                    el.setAttribute(`data-original-${event}`, events[event]);
                }
            });
        });
        
        // 禁用所有按钮和链接的默认行为
        const interactiveElements = this.previewDoc.querySelectorAll('button, a, input, select, textarea');
        interactiveElements.forEach(el => {
            el.style.pointerEvents = 'none';
            el.setAttribute('data-js-disabled', 'true');
        });
        
        console.log('已禁用预览区JavaScript功能');
    }
    
    enablePreviewJS() {
        // 恢复预览区的JavaScript功能
        if (!this.previewDoc) return;
        
        // 恢复script标签
        const disabledScripts = this.previewDoc.querySelectorAll('script[data-disabled="true"]');
        disabledScripts.forEach(script => {
            script.removeAttribute('data-disabled');
            script.type = 'text/javascript';
        });
        
        // 恢复事件监听器
        const elementsWithOriginalEvents = this.previewDoc.querySelectorAll('[data-original-onclick], [data-original-onmouseover], [data-original-onmouseout], [data-original-onchange], [data-original-onfocus], [data-original-onblur]');
        elementsWithOriginalEvents.forEach(el => {
            ['onclick', 'onmouseover', 'onmouseout', 'onchange', 'onfocus', 'onblur'].forEach(event => {
                const originalEvent = el.getAttribute(`data-original-${event}`);
                if (originalEvent) {
                    el.setAttribute(event, originalEvent);
                    el.removeAttribute(`data-original-${event}`);
                }
            });
        });
        
        // 恢复交互元素
        const disabledElements = this.previewDoc.querySelectorAll('[data-js-disabled="true"]');
        disabledElements.forEach(el => {
            el.style.pointerEvents = '';
            el.removeAttribute('data-js-disabled');
        });
        
        console.log('已恢复预览区JavaScript功能');
    }
    
    showLoadingState() {
        const editBtn = document.getElementById('toggleEditModeBtn');
        const editIcon = document.getElementById('editModeIcon');
        const editText = document.getElementById('editModeText');
        
        if (editBtn && editIcon && editText) {
            editBtn.classList.add('loading');
            editIcon.textContent = 'hourglass_empty';
            editText.textContent = '处理中...';
        }
    }
    
    updateToolbar(element) {
        // 更新工具栏状态（如果需要的话）
        const toolbar = document.querySelector('.preview-edit-toolbar');
        if (toolbar) {
            // 根据选中的元素类型更新工具栏
            this.updateToolbarForElement(element);
        }
    }
    
    updateToolbarForElement(element) {
        // 根据元素类型显示相应的编辑工具
        const tagName = element.tagName.toLowerCase();
        
        // 更新格式按钮状态
        const boldBtn = document.getElementById('toolbarBold');
        const italicBtn = document.getElementById('toolbarItalic');
        
        if (boldBtn) {
            boldBtn.classList.toggle('active', this.isElementBold(element));
        }
        if (italicBtn) {
            italicBtn.classList.toggle('active', this.isElementItalic(element));
        }
    }
    
    isElementBold(element) {
        const style = window.getComputedStyle(element);
        return style.fontWeight === 'bold' || parseInt(style.fontWeight) >= 700;
    }
    
    isElementItalic(element) {
        const style = window.getComputedStyle(element);
        return style.fontStyle === 'italic';
    }
    
    saveChanges() {
        this.syncToCode();
        this.disableEditMode();
        
        // 显示保存成功提示
        this.showSaveNotification();
    }
    
    showEditTips() {
        // 显示编辑提示
        const notification = document.createElement('div');
        notification.className = 'preview-notification';
        notification.innerHTML = `
            <div class="notification-header">
                <span class="notification-title">可视化编辑模式已启用</span>
                <span class="notification-close">&times;</span>
            </div>
            <div class="notification-body">
                <p>• 点击文本直接编辑内容</p>
                <p>• 点击图片可更换图片链接</p>
                <p>• 按 Ctrl+S 保存，ESC 退出编辑</p>
                <p>• 编辑完成后点击"保存"按钮同步到代码区</p>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // 显示动画
        setTimeout(() => notification.classList.add('active'), 10);
        
        // 添加关闭功能
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.classList.add('closing');
            setTimeout(() => notification.remove(), 300);
        });
        
        // 5秒后自动关闭
        setTimeout(() => {
            if (notification.parentNode) {
                notification.classList.add('closing');
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    }
    
    showSaveNotification() {
        const notification = document.createElement('div');
        notification.className = 'preview-notification';
        notification.innerHTML = `
            <div class="notification-header">
                <span class="notification-title">✅ 保存成功</span>
                <span class="notification-close">&times;</span>
            </div>
            <div class="notification-body">
                <p>编辑内容已同步到HTML代码区</p>
            </div>
        `;
        
        document.body.appendChild(notification);
        setTimeout(() => notification.classList.add('active'), 10);
        
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.classList.add('closing');
            setTimeout(() => notification.remove(), 300);
        });
        
        setTimeout(() => {
            if (notification.parentNode) {
                notification.classList.add('closing');
                setTimeout(() => notification.remove(), 300);
            }
        }, 3000);
    }
    
    // 工具栏命令
    execCommand(command, value = null) {
        if (!this.previewDoc) return;
        
        this.previewDoc.execCommand(command, false, value);
        // 标记为有未保存的更改
        this.hasUnsavedChanges = true;
        this.updateSaveButtonState();
    }
    
    changeTextColor() {
        const color = prompt('请输入颜色值 (如: #ff0000 或 red):', '#000000');
        if (color) {
            this.execCommand('foreColor', color);
        }
    }
    
    changeBackgroundColor() {
        const color = prompt('请输入背景颜色值 (如: #ffff00 或 yellow):', '#ffffff');
        if (color) {
            this.execCommand('backColor', color);
        }
    }
    
    insertLink() {
        const url = prompt('请输入链接URL:', 'https://');
        if (url) {
            this.execCommand('createLink', url);
        }
    }
    
    changeFontSize() {
        const size = prompt('请输入字体大小 (1-7):', '3');
        if (size && size >= 1 && size <= 7) {
            this.execCommand('fontSize', size);
        }
    }
    
    // === 拖放功能实现 ===
    setupDragAndDrop() {
        // 为可拖动元素添加拖放属性
        const draggableElements = this.previewDoc.querySelectorAll('img, h1, h2, h3, h4, h5, h6, p, div, section, article');
        draggableElements.forEach(el => {
            // 标记原本就有draggable属性的元素
            if (el.hasAttribute('draggable')) {
                el.setAttribute('data-original-draggable', 'true');
            }
            el.setAttribute('draggable', 'true');
            el.addEventListener('dragstart', (e) => this.handleDragStart(e));
            el.addEventListener('dragend', (e) => this.handleDragEnd(e));
        });
        
        // 为所有容器添加放置监听
        const containers = this.previewDoc.querySelectorAll('body, div, section, article, main, aside, header, footer');
        containers.forEach(container => {
            container.addEventListener('dragover', (e) => this.handleDragOver(e));
            container.addEventListener('drop', (e) => this.handleDrop(e));
        });
    }
    
    handleDragStart(e) {
        this.draggedElement = e.target;
        e.target.classList.add('element-being-dragged');
        
        // 设置拖拽数据
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', e.target.outerHTML);
        
        // 创建拖拽占位符
        this.createDragPlaceholder();
    }
    
    handleDragEnd(e) {
        e.target.classList.remove('element-being-dragged');
        this.removeDragPlaceholder();
        this.draggedElement = null;
    }
    
    handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        
        // 显示放置位置提示
        this.showDropIndicator(e);
    }
    
    handleDrop(e) {
        e.preventDefault();
        
        if (!this.draggedElement) return;
        
        const dropTarget = e.target;
        const rect = dropTarget.getBoundingClientRect();
        const dropY = e.clientY - rect.top;
        const elementHeight = rect.height;
        
        // 决定插入位置（上方或下方）
        const insertAfter = dropY > elementHeight / 2;
        
        // 移动元素
        if (insertAfter) {
            dropTarget.parentNode.insertBefore(this.draggedElement, dropTarget.nextSibling);
        } else {
            dropTarget.parentNode.insertBefore(this.draggedElement, dropTarget);
        }
        
        // 标记为有未保存的更改
        this.hasUnsavedChanges = true;
        this.updateSaveButtonState();
        
        // 清理
        this.removeDragPlaceholder();
    }
    
    createDragPlaceholder() {
        this.dragPlaceholder = this.previewDoc.createElement('div');
        this.dragPlaceholder.className = 'drag-placeholder';
        this.draggedElement.parentNode.insertBefore(this.dragPlaceholder, this.draggedElement);
    }
    
    removeDragPlaceholder() {
        if (this.dragPlaceholder && this.dragPlaceholder.parentNode) {
            this.dragPlaceholder.parentNode.removeChild(this.dragPlaceholder);
            this.dragPlaceholder = null;
        }
    }
    
    showDropIndicator(e) {
        // 实现拖拽时的视觉指示器
        const dropTarget = e.target;
        if (dropTarget === this.draggedElement) return;
        
        // 移除之前的指示器
        const prevIndicators = this.previewDoc.querySelectorAll('.drop-indicator');
        prevIndicators.forEach(indicator => indicator.remove());
        
        // 创建新的指示器
        const indicator = this.previewDoc.createElement('div');
        indicator.className = 'drop-indicator';
        indicator.style.cssText = `
            height: 2px;
            background: #1A73E8;
            margin: 2px 0;
            border-radius: 1px;
        `;
        
        const rect = dropTarget.getBoundingClientRect();
        const dropY = e.clientY - rect.top;
        const insertAfter = dropY > rect.height / 2;
        
        if (insertAfter) {
            dropTarget.parentNode.insertBefore(indicator, dropTarget.nextSibling);
        } else {
            dropTarget.parentNode.insertBefore(indicator, dropTarget);
        }
    }
    
    // === 图片编辑功能实现 ===
    setupImageEditing() {
        const images = this.previewDoc.querySelectorAll('img');
        images.forEach(img => {
            // 为现有图片设置编辑功能
            this.setupImageEditingForElement(img);
        });
    }
    
    selectImage(img) {
        // 如果已经在编辑同一张图片，不重复激活
        if (this.isImageEditActive && this.selectedImage === img) {
            return;
        }
        
        // 激活图片编辑状态
        this.activateImageEdit(img);
        console.log('图片进入编辑状态:', img.src);
    }
    
    // 激活图片编辑状态
    activateImageEdit(img) {
        // 先退出之前的编辑状态
        this.deactivateImageEdit();
        
        this.isImageEditActive = true;
        this.selectedImage = img;
        this.showImageOverlay(img);
        
        // 添加视觉反馈
        img.classList.add('image-editing-active');
        
        // 添加全局点击监听器
        this.addGlobalClickListener();
        
        // 添加位置监听器，确保菜单跟随图片
        this.addPositionListeners();
    }
    
    // 退出图片编辑状态
    deactivateImageEdit() {
        if (this.selectedImage) {
            this.selectedImage.classList.remove('image-editing-active');
        }
        
        this.hideImageOverlay();
        this.isImageEditActive = false;
        this.selectedImage = null;
        this.removeGlobalClickListener();
        this.removePositionListeners();
        
        console.log('退出图片编辑状态');
    }
    
    showImageOverlay(img) {
        const rect = img.getBoundingClientRect();
        const previewRect = this.previewDoc.body.getBoundingClientRect();
        
        // 创建覆盖层
        this.imageOverlay = this.previewDoc.createElement('div');
        this.imageOverlay.className = 'image-edit-overlay active';
        this.imageOverlay.style.cssText = `
            left: ${rect.left - previewRect.left}px;
            top: ${rect.top - previewRect.top}px;
            width: ${rect.width}px;
            height: ${rect.height}px;
        `;
        
        // 添加调整大小的控制点
        this.addResizeHandles();
        
        // 添加编辑菜单
        this.addImageEditMenu();
        
        this.previewDoc.body.appendChild(this.imageOverlay);
    }
    
    addResizeHandles() {
        const handles = ['nw', 'ne', 'sw', 'se'];
        handles.forEach(position => {
            const handle = this.previewDoc.createElement('div');
            handle.className = `image-resize-handle ${position}`;
            handle.addEventListener('mousedown', (e) => this.startResize(e, position));
            this.imageOverlay.appendChild(handle);
        });
    }
    
    addImageEditMenu() {
        const menu = this.previewDoc.createElement('div');
        menu.className = 'image-edit-menu';
        
        // 设置菜单为绝对定位，脱离覆盖层的相对定位
        menu.style.position = 'absolute';
        menu.style.zIndex = '1002';
        
        // 创建按钮并直接绑定事件监听器，而不是使用onclick
        const buttons = [
            { text: '替换', action: () => this.replaceImage() },
            { text: '缩放', action: () => this.showScaleDialog() },
            { text: '上传', action: () => this.uploadNewImage() },
            { text: '删除', action: () => this.deleteImage() },
            { text: '完成', action: () => this.deactivateImageEdit() }
        ];
        
        buttons.forEach(buttonData => {
            const button = this.previewDoc.createElement('button');
            button.className = 'image-edit-btn';
            button.textContent = buttonData.text;
            button.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                buttonData.action();
            });
            menu.appendChild(button);
        });
        
        this.imageOverlay.appendChild(menu);
        
        // 初始化菜单位置
        setTimeout(() => this.updateImageEditMenuPosition(), 0);
    }
    
    hideImageOverlay() {
        if (this.imageOverlay && this.imageOverlay.parentNode) {
            this.imageOverlay.parentNode.removeChild(this.imageOverlay);
            this.imageOverlay = null;
        }
    }
    
    startResize(e, position) {
        e.preventDefault();
        e.stopPropagation();
        
        console.log('调整大小事件触发:', position);
        
        // 设置调整大小状态
        document.body.classList.add('resizing-image');
        document.body.style.cursor = this.getResizeCursor(position);
        document.body.style.userSelect = 'none';
        
        // 简化坐标计算，直接使用iframe内的坐标
        const startX = e.clientX;
        const startY = e.clientY;
        const startWidth = this.selectedImage.offsetWidth;
        const startHeight = this.selectedImage.offsetHeight;
        const aspectRatio = startWidth / startHeight;
        
        console.log('开始调整大小:', position, '初始尺寸:', startWidth, 'x', startHeight, '起始坐标:', startX, startY);
        
        const onMouseMove = (moveEvent) => {
            // 计算鼠标移动距离
            const deltaX = moveEvent.clientX - startX;
            const deltaY = moveEvent.clientY - startY;
            
            let newWidth, newHeight;
            
            switch (position) {
                case 'se': // 右下角
                    newWidth = Math.max(50, startWidth + deltaX);
                    break;
                case 'sw': // 左下角
                    newWidth = Math.max(50, startWidth - deltaX);
                    break;
                case 'ne': // 右上角
                    newWidth = Math.max(50, startWidth + deltaX);
                    break;
                case 'nw': // 左上角
                    newWidth = Math.max(50, startWidth - deltaX);
                    break;
            }
            
            newHeight = newWidth / aspectRatio;
            
            console.log('调整大小:', position, 'delta:', deltaX, deltaY, '新尺寸:', newWidth, 'x', newHeight);
            
            // 应用新尺寸
            this.selectedImage.style.width = newWidth + 'px';
            this.selectedImage.style.height = newHeight + 'px';
            
            // 更新覆盖层
            this.updateOverlayPosition();
        };
        
        const onMouseUp = () => {
            // 移除iframe内的事件监听器
            this.previewDoc.removeEventListener('mousemove', onMouseMove);
            this.previewDoc.removeEventListener('mouseup', onMouseUp);
            
            // 恢复正常状态
            document.body.classList.remove('resizing-image');
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
            
            console.log('完成尺寸调整');
            
            // 标记为有未保存的更改
            this.hasUnsavedChanges = true;
            this.updateSaveButtonState();
        };
        
        // 在iframe内监听事件以保持坐标系一致
        this.previewDoc.addEventListener('mousemove', onMouseMove);
        this.previewDoc.addEventListener('mouseup', onMouseUp);
        
        // 同时在主窗口监听，处理鼠标移出iframe的情况
        const mainMouseMove = (moveEvent) => {
            // 获取iframe位置
            const iframe = document.getElementById('preview-frame');
            if (!iframe) return;
            
            const iframeRect = iframe.getBoundingClientRect();
            // 转换主窗口坐标到iframe坐标
            const iframeX = moveEvent.clientX - iframeRect.left;
            const iframeY = moveEvent.clientY - iframeRect.top;
            
            // 创建模拟的iframe事件
            const mockEvent = { clientX: iframeX, clientY: iframeY };
            onMouseMove(mockEvent);
        };
        
        const mainMouseUp = () => {
            document.removeEventListener('mousemove', mainMouseMove);
            document.removeEventListener('mouseup', mainMouseUp);
            onMouseUp();
        };
        
        document.addEventListener('mousemove', mainMouseMove);
        document.addEventListener('mouseup', mainMouseUp);
    }
    
    getResizeCursor(position) {
        const cursors = {
            'nw': 'nw-resize',
            'ne': 'ne-resize',
            'sw': 'sw-resize',
            'se': 'se-resize'
        };
        return cursors[position] || 'default';
    }
    
    // 添加全局点击监听器
    addGlobalClickListener() {
        this.removeGlobalClickListener(); // 先移除旧的
        
        this.globalClickHandler = (e) => {
            // 检查点击是否在编辑相关元素内
            const isClickInsideEditArea = (
                e.target === this.selectedImage ||
                (this.imageOverlay && this.imageOverlay.contains(e.target)) ||
                e.target.closest('.image-edit-overlay') ||
                e.target.closest('.image-edit-menu') ||
                e.target.closest('.scale-dialog-overlay') ||
                e.target.closest('.upload-dialog-overlay')
            );
            
            // 检查是否在调整大小状态
            const isResizing = document.body.classList.contains('resizing-image');
            
            if (!isClickInsideEditArea && !isResizing) {
                this.deactivateImageEdit();
            }
        };
        
        // 延迟添加，避免立即触发
        setTimeout(() => {
            // 监听主窗口点击
            document.addEventListener('click', this.globalClickHandler, true);
            
            // 同时监听iframe内的点击
            if (this.previewDoc) {
                this.previewDoc.addEventListener('click', this.globalClickHandler, true);
            }
        }, 10);
    }
    
    // 移除全局点击监听器
    removeGlobalClickListener() {
        if (this.globalClickHandler) {
            document.removeEventListener('click', this.globalClickHandler, true);
            if (this.previewDoc) {
                this.previewDoc.removeEventListener('click', this.globalClickHandler, true);
            }
            this.globalClickHandler = null;
        }
    }
    
    // 添加键盘快捷键支持
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // ESC键退出图片编辑状态
            if (e.key === 'Escape' && this.isImageEditActive) {
                e.preventDefault();
                this.deactivateImageEdit();
            }
            
            // Delete键删除选中的图片
            if (e.key === 'Delete' && this.isImageEditActive && this.selectedImage) {
                e.preventDefault();
                this.deleteImage();
            }
        });
    }
    
    updateOverlayPosition() {
        if (!this.imageOverlay || !this.selectedImage) return;
        
        const rect = this.selectedImage.getBoundingClientRect();
        const previewRect = this.previewDoc.body.getBoundingClientRect();
        
        this.imageOverlay.style.left = (rect.left - previewRect.left) + 'px';
        this.imageOverlay.style.top = (rect.top - previewRect.top) + 'px';
        this.imageOverlay.style.width = rect.width + 'px';
        this.imageOverlay.style.height = rect.height + 'px';
        
        // 同时更新编辑菜单位置
        this.updateImageEditMenuPosition();
    }
    
    updateImageEditMenuPosition() {
        const menu = this.imageOverlay?.querySelector('.image-edit-menu');
        if (!menu || !this.selectedImage) return;
        
        const rect = this.selectedImage.getBoundingClientRect();
        const previewRect = this.previewDoc.body.getBoundingClientRect();
        const menuRect = menu.getBoundingClientRect();
        
        // 计算菜单的理想位置（图片上方）
        let menuLeft = rect.left - previewRect.left;
        let menuTop = rect.top - previewRect.top - 45; // 菜单高度 + 间距
        
        // 智能位置调整 - 防止菜单超出视窗
        const previewWidth = this.previewDoc.documentElement.scrollWidth;
        const previewHeight = this.previewDoc.documentElement.scrollHeight;
        const menuWidth = menuRect.width || 200; // 估算菜单宽度
        const menuHeight = 35; // 菜单高度
        
        // 水平位置调整
        if (menuLeft + menuWidth > previewWidth) {
            menuLeft = previewWidth - menuWidth - 10; // 右对齐，留10px边距
        }
        if (menuLeft < 10) {
            menuLeft = 10; // 左边距
        }
        
        // 垂直位置调整 - 如果上方空间不足，放到图片下方
        if (menuTop < 10) {
            menuTop = rect.bottom - previewRect.top + 5; // 放到图片下方
            menu.classList.add('menu-below');
        } else {
            menu.classList.remove('menu-below');
        }
        
        // 应用计算后的位置
        menu.style.left = menuLeft + 'px';
        menu.style.top = menuTop + 'px';
        
        console.log('菜单位置更新:', { menuLeft, menuTop, imageRect: rect });
    }
    
    // 添加位置监听器
    addPositionListeners() {
        // 移除旧的监听器
        this.removePositionListeners();
        
        // 监听窗口滚动
        this.scrollListener = () => {
            if (this.isImageEditActive) {
                this.updateOverlayPosition();
            }
        };
        
        // 监听窗口大小变化
        this.resizeListener = () => {
            if (this.isImageEditActive) {
                setTimeout(() => this.updateOverlayPosition(), 100);
            }
        };
        
        // 监听内容变化（MutationObserver）
        this.mutationObserver = new MutationObserver((mutations) => {
            let shouldUpdate = false;
            mutations.forEach((mutation) => {
                // 检查是否有影响图片位置的变化
                if (mutation.type === 'childList' || 
                    (mutation.type === 'attributes' && 
                     ['style', 'class'].includes(mutation.attributeName))) {
                    shouldUpdate = true;
                }
            });
            
            if (shouldUpdate && this.isImageEditActive) {
                setTimeout(() => this.updateOverlayPosition(), 50);
            }
        });
        
        // 添加监听器
        if (this.previewDoc) {
            this.previewDoc.addEventListener('scroll', this.scrollListener);
            this.previewDoc.defaultView?.addEventListener('resize', this.resizeListener);
            
            // 观察整个文档的变化
            this.mutationObserver.observe(this.previewDoc.body, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ['style', 'class']
            });
        }
        
        // 主窗口的滚动和大小变化
        window.addEventListener('scroll', this.scrollListener);
        window.addEventListener('resize', this.resizeListener);
        
        // 定期检查位置（作为备用方案）
        this.positionCheckInterval = setInterval(() => {
            if (this.isImageEditActive && this.selectedImage) {
                this.updateOverlayPosition();
            }
        }, 1000); // 每秒检查一次
        
        console.log('位置监听器已添加');
    }
    
    // 移除位置监听器
    removePositionListeners() {
        if (this.scrollListener) {
            this.previewDoc?.removeEventListener('scroll', this.scrollListener);
            this.previewDoc?.defaultView?.removeEventListener('resize', this.resizeListener);
            window.removeEventListener('scroll', this.scrollListener);
            window.removeEventListener('resize', this.resizeListener);
        }
        
        if (this.mutationObserver) {
            this.mutationObserver.disconnect();
            this.mutationObserver = null;
        }
        
        if (this.positionCheckInterval) {
            clearInterval(this.positionCheckInterval);
            this.positionCheckInterval = null;
        }
        
        this.scrollListener = null;
        this.resizeListener = null;
        
        console.log('位置监听器已移除');
    }
    
    replaceImage() {
        const newSrc = prompt('请输入新的图片URL:', this.selectedImage.src);
        if (newSrc && newSrc !== this.selectedImage.src) {
            this.selectedImage.src = newSrc;
            // 标记为有未保存的更改
            this.hasUnsavedChanges = true;
            this.updateSaveButtonState();
        }
    }
    
    deleteImage() {
        if (confirm('确定要删除这张图片吗？')) {
            this.selectedImage.remove();
            this.deactivateImageEdit();
            // 标记为有未保存的更改
            this.hasUnsavedChanges = true;
            this.updateSaveButtonState();
        }
    }
    
    showImageContextMenu(e) {
        e.preventDefault();
        
        // 移除之前的菜单
        this.hideContextMenu();
        
        // 创建右键菜单
        this.contextMenu = this.previewDoc.createElement('div');
        this.contextMenu.className = 'context-menu';
        this.contextMenu.style.cssText = `
            left: ${e.clientX}px;
            top: ${e.clientY}px;
            display: block;
        `;
        
        // 创建菜单项并绑定事件监听器
        const menuItems = [
            { text: '替换图片', action: () => this.replaceImage() },
            { text: '上传新图片', action: () => this.uploadNewImage() },
            { text: '复制图片', action: () => this.copyImage() },
            { text: '删除图片', action: () => this.deleteImage() }
        ];
        
        menuItems.forEach(itemData => {
            const item = this.previewDoc.createElement('div');
            item.className = 'context-menu-item';
            item.textContent = itemData.text;
            item.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.hideContextMenu();
                itemData.action();
            });
            this.contextMenu.appendChild(item);
        });
        
        this.previewDoc.body.appendChild(this.contextMenu);
        
        // 点击其他地方隐藏菜单
        setTimeout(() => {
            this.previewDoc.addEventListener('click', () => this.hideContextMenu(), { once: true });
        }, 10);
    }
    
    hideContextMenu() {
        if (this.contextMenu && this.contextMenu.parentNode) {
            this.contextMenu.parentNode.removeChild(this.contextMenu);
            this.contextMenu = null;
        }
    }
    
    // === 图片上传功能实现 ===
    addImageUploadArea() {
        // 检查是否已经存在上传区域
        const existingUploadArea = this.previewDoc.querySelector('.image-upload-area');
        if (existingUploadArea) {
            return; // 已存在，不重复创建
        }
        
        const uploadArea = this.previewDoc.createElement('div');
        uploadArea.className = 'image-upload-area';
        uploadArea.style.display = 'none'; // 默认隐藏，因为现在使用工具栏按钮
        uploadArea.innerHTML = `
            <div class="upload-icon">📁</div>
            <div class="upload-text">
                点击工具栏的📷按钮上传图片<br>
                <small>支持 JPG, PNG, GIF, WebP 格式，最大5MB</small><br>
                <small style="color: #f56565;">⚠️ 图片将在24小时后自动删除</small>
            </div>
        `;
        
        // 添加到页面底部（隐藏状态）
        this.previewDoc.body.appendChild(uploadArea);
    }
    
    async handleFileUpload(files) {
        console.log('开始处理文件上传，文件数量:', files.length);
        
        for (const file of files) {
            console.log('处理文件:', file.name, '类型:', file.type, '大小:', file.size);
            
            if (file.type.startsWith('image/')) {
                try {
                    console.log('开始上传图片:', file.name);
                    const imageUrl = await this.uploadImageToServer(file);
                    console.log('图片上传成功，URL:', imageUrl);
                    this.insertImage(imageUrl);
                    console.log('图片已插入到页面');
                } catch (error) {
                    console.error('图片上传失败:', error);
                    console.error('错误详情:', error.message, error.stack);
                    alert(`图片上传失败：${error.message}`);
                }
            } else {
                console.warn('跳过非图片文件:', file.name, file.type);
            }
        }
    }
    
    async uploadImageToServer(file) {
        console.log('开始上传图片到服务器:', file.name);
        
        try {
            // 显示上传前提醒
            console.log('显示上传确认对话框');
            const proceed = await this.showUploadConfirmation(file);
            console.log('用户确认结果:', proceed);
            
            if (!proceed) {
                throw new Error('用户取消上传');
            }
            
            // 创建FormData
            console.log('创建FormData');
            const formData = new FormData();
            formData.append('file', file);
            formData.append('type', 'image');
            console.log('FormData创建完成');
            
            // 获取验证码（如果需要）
            console.log('获取验证码');
            const captchaResponse = await fetch('/api/captcha');
            if (!captchaResponse.ok) {
                throw new Error('获取验证码失败');
            }
            const captchaData = await captchaResponse.json();
            console.log('验证码数据:', captchaData);
            
            const captchaAnswer = prompt(`请回答验证码：${captchaData.question}`);
            console.log('用户输入验证码:', captchaAnswer);
            
            if (!captchaAnswer) {
                throw new Error('需要验证码才能上传');
            }
            
            formData.append('captchaSessionId', captchaData.sessionId);
            formData.append('captchaAnswer', captchaAnswer);
            
            // 显示上传进度
            console.log('显示上传进度');
            const progressNotification = this.showUploadProgress();
            
            try {
                // 上传到服务器
                console.log('开始发送上传请求');
                const response = await fetch('/api/upload', {
                    method: 'POST',
                    body: formData
                });
                
                console.log('上传响应状态:', response.status, response.statusText);
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('上传失败响应:', errorText);
                    let errorData;
                    try {
                        errorData = JSON.parse(errorText);
                    } catch (e) {
                        errorData = { message: errorText };
                    }
                    throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
                }
                
                const result = await response.json();
                console.log('上传成功响应:', result);
                
                // 隐藏进度通知
                progressNotification.remove();
                
                // 显示上传成功通知
                this.showUploadSuccess(result);
                
                const imageUrl = result.url || result.previewUrl;
                console.log('返回图片URL:', imageUrl);
                return imageUrl;
            } catch (error) {
                console.error('上传请求过程中出错:', error);
                // 隐藏进度通知
                progressNotification.remove();
                throw error;
            }
        } catch (error) {
            console.error('uploadImageToServer整体错误:', error);
            throw error;
        }
    }
    
    async showUploadConfirmation(file) {
        return new Promise((resolve) => {
            const modal = document.createElement('div');
            modal.className = 'upload-confirmation-modal';
            modal.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.5);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 10000;
            `;
            
            const fileSize = (file.size / 1024 / 1024).toFixed(2);
            
            modal.innerHTML = `
                <div style="
                    background: white;
                    padding: 24px;
                    border-radius: 8px;
                    max-width: 400px;
                    margin: 20px;
                    box-shadow: 0 8px 16px rgba(0,0,0,0.2);
                ">
                    <h3 style="margin: 0 0 16px 0; color: #1A73E8;">
                        📷 图片上传确认
                    </h3>
                    <div style="margin-bottom: 16px; color: #666; line-height: 1.5;">
                        <p><strong>文件名：</strong>${file.name}</p>
                        <p><strong>文件大小：</strong>${fileSize} MB</p>
                        <p><strong>文件类型：</strong>${file.type}</p>
                    </div>
                    <div style="
                        background: #fff3cd;
                        border: 1px solid #ffeaa7;
                        padding: 12px;
                        border-radius: 4px;
                        margin-bottom: 16px;
                        color: #856404;
                    ">
                        <strong>⚠️ 重要提醒：</strong><br>
                        • 图片将上传到服务器本地存储<br>
                        • 文件将在 <strong>24小时后自动删除</strong><br>
                        • 请及时保存或下载需要长期使用的图片<br>
                        • 最大支持5MB的图片文件
                    </div>
                    <div style="display: flex; gap: 12px; justify-content: flex-end;">
                        <button id="cancelUpload" style="
                            padding: 8px 16px;
                            border: 1px solid #ccc;
                            background: white;
                            border-radius: 4px;
                            cursor: pointer;
                        ">取消</button>
                        <button id="confirmUpload" style="
                            padding: 8px 16px;
                            background: #1A73E8;
                            color: white;
                            border: none;
                            border-radius: 4px;
                            cursor: pointer;
                        ">确认上传</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            
            // 绑定事件
            modal.querySelector('#cancelUpload').addEventListener('click', () => {
                modal.remove();
                resolve(false);
            });
            
            modal.querySelector('#confirmUpload').addEventListener('click', () => {
                modal.remove();
                resolve(true);
            });
            
            // 点击背景关闭
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.remove();
                    resolve(false);
                }
            });
        });
    }
    
    showUploadProgress() {
        const notification = document.createElement('div');
        notification.className = 'upload-progress-notification';
        notification.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: white;
            padding: 16px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            border-left: 4px solid #1A73E8;
            z-index: 9999;
            display: flex;
            align-items: center;
            gap: 12px;
        `;
        
        notification.innerHTML = `
            <div class="upload-spinner" style="
                width: 20px;
                height: 20px;
                border: 2px solid #e3f2fd;
                border-top: 2px solid #1A73E8;
                border-radius: 50%;
                animation: spin 1s linear infinite;
            "></div>
            <span>正在上传图片...</span>
        `;
        
        // 添加旋转动画
        const style = document.createElement('style');
        style.textContent = `
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(notification);
        return notification;
    }
    
    showUploadSuccess(result) {
        const notification = document.createElement('div');
        notification.className = 'upload-success-notification';
        notification.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: white;
            padding: 16px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            border-left: 4px solid #4caf50;
            z-index: 9999;
            max-width: 350px;
        `;
        
        const expiresDate = new Date(result.expiresAt).toLocaleString('zh-CN');
        
        notification.innerHTML = `
            <div style="display: flex; align-items: flex-start; gap: 12px;">
                <span style="color: #4caf50; font-size: 20px;">✅</span>
                <div>
                    <div style="font-weight: 500; margin-bottom: 4px;">
                        图片上传成功！
                    </div>
                    <div style="font-size: 12px; color: #666; line-height: 1.4;">
                        文件将于 ${expiresDate} 自动删除<br>
                        <a href="${result.url}" target="_blank" style="color: #1A73E8;">查看图片</a>
                    </div>
                </div>
                <button onclick="this.parentNode.parentNode.remove()" style="
                    background: none;
                    border: none;
                    font-size: 16px;
                    cursor: pointer;
                    color: #999;
                ">&times;</button>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        // 6秒后自动关闭
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 6000);
    }
    
    insertImage(imageUrl) {
        const img = this.previewDoc.createElement('img');
        img.src = imageUrl;
        img.style.maxWidth = '100%';
        img.style.height = 'auto';
        img.alt = '上传的图片';
        
        // 插入到当前选中位置或页面末尾
        if (this.selectedElement) {
            this.selectedElement.parentNode.insertBefore(img, this.selectedElement.nextSibling);
        } else {
            // 插入到上传区域前面
            const uploadArea = this.previewDoc.querySelector('.image-upload-area');
            uploadArea.parentNode.insertBefore(img, uploadArea);
        }
        
        // 设置完整的图片编辑功能
        this.setupImageEditingForElement(img);
        
        // 标记为有未保存的更改
        this.hasUnsavedChanges = true;
        this.updateSaveButtonState();
    }
    
    // 为单个图片元素设置完整的编辑功能
    setupImageEditingForElement(img) {
        // 设置可编辑属性
        img.setAttribute('data-editable', 'image');
        
        // 添加点击选择功能
        img.addEventListener('click', (e) => this.selectImage(e.target));
        
        // 添加双击快速替换功能
        img.addEventListener('dblclick', (e) => {
            e.preventDefault();
            this.activateImageEdit(img);
            setTimeout(() => this.replaceImage(), 100);
        });
        
        // 添加右键菜单功能
        img.addEventListener('contextmenu', (e) => this.showImageContextMenu(e));
        
        // 设置拖拽功能
        img.setAttribute('draggable', 'true');
        img.addEventListener('dragstart', (e) => this.handleDragStart(e));
        img.addEventListener('dragend', (e) => this.handleDragEnd(e));
        
        console.log('已为图片设置完整编辑功能:', img.src);
    }
    
    uploadNewImage() {
        this.showUploadDialog();
    }
    
    showUploadDialog() {
        console.log('显示上传对话框');
        this.createUploadDialog();
    }
    
    createUploadDialog() {
        console.log('创建上传对话框');
        
        // 移除之前的对话框（如果存在）
        const existingDialog = document.querySelector('.upload-dialog-overlay');
        if (existingDialog) {
            console.log('移除已存在的对话框');
            existingDialog.remove();
        }
        
        // 创建对话框覆盖层
        const dialogOverlay = document.createElement('div');
        dialogOverlay.className = 'upload-dialog-overlay';
        
        // 创建对话框内容
        const dialogContent = document.createElement('div');
        dialogContent.className = 'upload-dialog-content';
        dialogContent.innerHTML = `
            <div class="upload-dialog-header">
                <h3>📷 上传图片</h3>
                <button class="upload-dialog-close">&times;</button>
            </div>
            <div class="upload-dialog-body">
                <div class="upload-info">
                    <div class="upload-icon">📁</div>
                    <div class="upload-text">
                        <p><strong>点击或拖拽图片到这里上传</strong></p>
                        <p><small>支持 JPG, PNG, GIF, WebP 格式，最大5MB</small></p>
                        <p><small style="color: #f56565;">⚠️ 图片将在24小时后自动删除</small></p>
                    </div>
                </div>
                <div class="upload-area-dialog">
                    <input type="file" accept="image/*" multiple id="dialogFileInput">
                    <div class="upload-drop-zone">
                        <span class="material-icons" style="font-size: 48px; color: #ccc;">cloud_upload</span>
                        <p>点击此处选择文件或拖拽文件到此区域</p>
                    </div>
                </div>
            </div>
            <div class="upload-dialog-footer">
                <button class="material-button" id="cancelUpload">取消</button>
                <button class="material-button raised" id="confirmUpload">确认上传</button>
            </div>
        `;
        
        dialogOverlay.appendChild(dialogContent);
        document.body.appendChild(dialogOverlay);
        
        console.log('上传对话框已添加到页面');
        
        // 绑定事件
        this.bindUploadDialogEvents(dialogOverlay);
        
        console.log('上传对话框事件绑定完成');
    }
    
    bindUploadDialogEvents(dialogOverlay) {
        const fileInput = dialogOverlay.querySelector('#dialogFileInput');
        const dropZone = dialogOverlay.querySelector('.upload-drop-zone');
        const cancelBtn = dialogOverlay.querySelector('#cancelUpload');
        const confirmBtn = dialogOverlay.querySelector('#confirmUpload');
        const closeBtn = dialogOverlay.querySelector('.upload-dialog-close');
        
        // 选择的文件
        let selectedFiles = null;
        
        // 文件选择
        fileInput.addEventListener('change', (e) => {
            selectedFiles = e.target.files;
            this.updateUploadDialogUI(dialogOverlay, selectedFiles);
        });
        
        // 点击上传区域选择文件
        dropZone.addEventListener('click', () => {
            fileInput.click();
        });
        
        // 拖拽功能
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.classList.add('drag-over');
        });
        
        dropZone.addEventListener('dragleave', () => {
            dropZone.classList.remove('drag-over');
        });
        
        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('drag-over');
            selectedFiles = e.dataTransfer.files;
            this.updateUploadDialogUI(dialogOverlay, selectedFiles);
        });
        
        // 取消按钮
        cancelBtn.addEventListener('click', () => {
            this.closeUploadDialog(dialogOverlay);
        });
        
        // 关闭按钮
        closeBtn.addEventListener('click', () => {
            this.closeUploadDialog(dialogOverlay);
        });
        
        // 确认上传按钮
        confirmBtn.addEventListener('click', async () => {
            console.log('确认上传按钮被点击');
            console.log('选择的文件:', selectedFiles);
            console.log('文件数量:', selectedFiles ? selectedFiles.length : 0);
            
            if (selectedFiles && selectedFiles.length > 0) {
                console.log('开始处理上传');
                this.closeUploadDialog(dialogOverlay);
                await this.handleFileUpload(selectedFiles);
            } else {
                console.warn('没有选择文件或文件列表为空');
                alert('请先选择要上传的图片文件');
            }
        });
        
        // 点击覆盖层外部关闭
        dialogOverlay.addEventListener('click', (e) => {
            if (e.target === dialogOverlay) {
                this.closeUploadDialog(dialogOverlay);
            }
        });
        
        // ESC键关闭
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeUploadDialog(dialogOverlay);
            }
        });
    }
    
    updateUploadDialogUI(dialogOverlay, files) {
        const dropZone = dialogOverlay.querySelector('.upload-drop-zone');
        const confirmBtn = dialogOverlay.querySelector('#confirmUpload');
        
        if (files && files.length > 0) {
            const fileNames = Array.from(files).map(f => f.name).join(', ');
            dropZone.innerHTML = `
                <span class="material-icons" style="font-size: 48px; color: #4CAF50;">check_circle</span>
                <p><strong>已选择 ${files.length} 个文件：</strong></p>
                <p style="color: #666; word-break: break-all;">${fileNames}</p>
                <p><small>点击"确认上传"开始上传</small></p>
            `;
            confirmBtn.disabled = false;
            confirmBtn.style.opacity = '1';
        } else {
            dropZone.innerHTML = `
                <span class="material-icons" style="font-size: 48px; color: #ccc;">cloud_upload</span>
                <p>点击此处选择文件或拖拽文件到此区域</p>
            `;
            confirmBtn.disabled = true;
            confirmBtn.style.opacity = '0.5';
        }
    }
    
    closeUploadDialog(dialogOverlay) {
        if (dialogOverlay && dialogOverlay.parentNode) {
            dialogOverlay.remove();
        }
    }
    
    // === 图片缩放功能实现 ===
    showScaleDialog() {
        console.log('显示图片缩放对话框');
        this.createScaleDialog();
    }
    
    createScaleDialog() {
        console.log('创建缩放对话框');
        
        // 确保有选中的图片
        if (!this.selectedImage) {
            console.error('没有选中的图片，无法创建缩放对话框');
            return;
        }
        
        // 移除之前的对话框（如果存在）
        const existingDialog = document.querySelector('.scale-dialog-overlay');
        if (existingDialog) {
            console.log('移除已存在的缩放对话框');
            existingDialog.remove();
        }
        
        // 保存当前编辑图片的引用和原始尺寸
        this.scaleTargetImage = this.selectedImage;
        this.originalWidth = this.selectedImage.offsetWidth;
        this.originalHeight = this.selectedImage.offsetHeight;
        this.originalAspectRatio = this.originalWidth / this.originalHeight;
        
        // 创建对话框覆盖层
        const dialogOverlay = document.createElement('div');
        dialogOverlay.className = 'scale-dialog-overlay';
        
        // 创建对话框内容
        const dialogContent = document.createElement('div');
        dialogContent.className = 'scale-dialog-content';
        dialogContent.innerHTML = this.generateScaleDialogHTML();
        
        dialogOverlay.appendChild(dialogContent);
        document.body.appendChild(dialogOverlay);
        
        console.log('缩放对话框已添加到页面');
        
        // 绑定事件
        this.bindScaleDialogEvents(dialogOverlay);
        
        console.log('缩放对话框事件绑定完成');
    }
    
    generateScaleDialogHTML() {
        return `
            <div class="scale-dialog-header">
                <h3>🖼️ 图片缩放设置</h3>
                <button class="scale-dialog-close">&times;</button>
            </div>
            <div class="scale-dialog-body">
                <div class="current-size-info">
                    <p><strong>当前尺寸:</strong> <span id="currentSize">${this.originalWidth} × ${this.originalHeight} px</span></p>
                </div>
                
                <div class="preset-scale-section">
                    <h4>📊 快速比例</h4>
                    <div class="preset-scale-grid" id="presetScaleGrid">
                        <button class="preset-scale-btn" data-scale="0.25">25%</button>
                        <button class="preset-scale-btn" data-scale="0.5">50%</button>
                        <button class="preset-scale-btn" data-scale="0.75">75%</button>
                        <button class="preset-scale-btn active" data-scale="1.0">100%</button>
                        <button class="preset-scale-btn" data-scale="1.25">125%</button>
                        <button class="preset-scale-btn" data-scale="1.5">150%</button>
                        <button class="preset-scale-btn" data-scale="2.0">200%</button>
                        <button class="preset-scale-btn" data-scale="3.0">300%</button>
                    </div>
                </div>
                
                <div class="slider-scale-section">
                    <h4>📏 自定义比例</h4>
                    <div class="scale-slider-container">
                        <input type="range" id="scaleSlider" class="scale-slider" 
                               min="0.1" max="5.0" step="0.05" value="1.0">
                        <div class="slider-labels">
                            <span>10%</span>
                            <span id="sliderValue">100%</span>
                            <span>500%</span>
                        </div>
                    </div>
                </div>
                
                <div class="size-input-section">
                    <h4>📐 精确尺寸</h4>
                    <div class="size-input-group">
                        <label>宽度:</label>
                        <input type="number" id="widthInput" class="size-input" 
                               value="${this.originalWidth}" min="10" max="2000">
                        <span>px</span>
                        
                        <label>高度:</label>
                        <input type="number" id="heightInput" class="size-input" 
                               value="${this.originalHeight}" min="10" max="2000">
                        <span>px</span>
                        
                        <label class="aspect-ratio-toggle">
                            <input type="checkbox" id="aspectRatioLock" checked>
                            🔗 保持比例
                        </label>
                    </div>
                </div>
                
                <div class="new-size-info">
                    <p><strong>新尺寸:</strong> <span id="newSize">${this.originalWidth} × ${this.originalHeight} px</span></p>
                </div>
            </div>
            <div class="scale-dialog-footer">
                <button class="material-button" id="cancelScale">取消</button>
                <button class="material-button raised" id="confirmScale">确定</button>
            </div>
        `;
    }
    
    bindScaleDialogEvents(dialogOverlay) {
        // 获取各种控件
        const presetButtons = dialogOverlay.querySelectorAll('.preset-scale-btn');
        const scaleSlider = dialogOverlay.querySelector('#scaleSlider');
        const sliderValue = dialogOverlay.querySelector('#sliderValue');
        const widthInput = dialogOverlay.querySelector('#widthInput');
        const heightInput = dialogOverlay.querySelector('#heightInput');
        const aspectRatioLock = dialogOverlay.querySelector('#aspectRatioLock');
        const cancelBtn = dialogOverlay.querySelector('#cancelScale');
        const confirmBtn = dialogOverlay.querySelector('#confirmScale');
        const closeBtn = dialogOverlay.querySelector('.scale-dialog-close');
        
        // 预设比例按钮事件
        presetButtons.forEach(button => {
            button.addEventListener('click', () => {
                const scale = parseFloat(button.dataset.scale);
                this.handlePresetScale(scale);
                this.updateActivePreset(button);
            });
        });
        
        // 滑块事件
        scaleSlider.addEventListener('input', (e) => {
            const scale = parseFloat(e.target.value);
            this.handleSliderChange(scale);
            sliderValue.textContent = Math.round(scale * 100) + '%';
        });
        
        // 尺寸输入事件
        widthInput.addEventListener('input', (e) => {
            this.handleSizeInput('width', e.target.value);
        });
        
        heightInput.addEventListener('input', (e) => {
            this.handleSizeInput('height', e.target.value);
        });
        
        // 比例锁定切换
        aspectRatioLock.addEventListener('change', () => {
            console.log('比例锁定状态:', aspectRatioLock.checked);
        });
        
        // 取消按钮
        cancelBtn.addEventListener('click', () => {
            this.cancelScale();
        });
        
        // 确认按钮
        confirmBtn.addEventListener('click', () => {
            this.confirmScale();
        });
        
        // 关闭按钮
        closeBtn.addEventListener('click', () => {
            this.cancelScale();
        });
        
        // 点击外部关闭
        dialogOverlay.addEventListener('click', (e) => {
            if (e.target === dialogOverlay) {
                this.cancelScale();
            }
        });
        
        // ESC键关闭 - 使用绑定的函数引用，便于后续移除
        this.scaleDialogKeyHandler = (e) => {
            if (e.key === 'Escape') {
                this.cancelScale();
            }
        };
        document.addEventListener('keydown', this.scaleDialogKeyHandler);
    }
    
    handlePresetScale(scale) {
        console.log('处理预设比例:', scale);
        
        const newWidth = Math.round(this.originalWidth * scale);
        const newHeight = Math.round(this.originalHeight * scale);
        
        this.updateScalePreview(newWidth, newHeight);
        this.updateSliderPosition(scale);
        this.updateSizeInputs(newWidth, newHeight);
    }
    
    handleSliderChange(scale) {
        console.log('处理滑块变化:', scale);
        
        const newWidth = Math.round(this.originalWidth * scale);
        const newHeight = Math.round(this.originalHeight * scale);
        
        this.updateScalePreview(newWidth, newHeight);
        this.updatePresetSelection(scale);
        this.updateSizeInputs(newWidth, newHeight);
    }
    
    handleSizeInput(dimension, value) {
        console.log('处理尺寸输入:', dimension, value);
        
        const aspectRatioLock = document.querySelector('#aspectRatioLock');
        const isLocked = aspectRatioLock ? aspectRatioLock.checked : true;
        
        let newWidth, newHeight;
        
        if (dimension === 'width') {
            newWidth = parseInt(value) || this.originalWidth;
            newHeight = isLocked 
                ? Math.round(newWidth / this.originalAspectRatio) 
                : this.scaleTargetImage.offsetHeight;
        } else {
            newHeight = parseInt(value) || this.originalHeight;
            newWidth = isLocked 
                ? Math.round(newHeight * this.originalAspectRatio) 
                : this.scaleTargetImage.offsetWidth;
        }
        
        this.updateScalePreview(newWidth, newHeight);
        this.updateSliderAndPresets(newWidth, newHeight);
        
        // 如果锁定比例，更新另一个输入框
        if (isLocked) {
            if (dimension === 'width') {
                const heightInput = document.querySelector('#heightInput');
                if (heightInput) heightInput.value = newHeight;
            } else {
                const widthInput = document.querySelector('#widthInput');
                if (widthInput) widthInput.value = newWidth;
            }
        }
    }
    
    updateScalePreview(width, height) {
        // 确保目标图片存在
        if (!this.scaleTargetImage) {
            console.error('缩放目标图片不存在');
            return;
        }
        
        // 临时应用新尺寸（不保存）
        this.scaleTargetImage.style.width = width + 'px';
        this.scaleTargetImage.style.height = height + 'px';
        
        // 更新覆盖层位置
        this.updateOverlayPosition();
        
        // 更新界面显示
        this.updateSizeDisplay(width, height);
        
        // 添加预览标识
        this.scaleTargetImage.classList.add('scale-preview');
        
        console.log('预览尺寸更新:', width, 'x', height);
    }
    
    updateSizeDisplay(width, height) {
        const newSizeSpan = document.querySelector('#newSize');
        if (newSizeSpan) {
            newSizeSpan.textContent = `${width} × ${height} px`;
        }
    }
    
    updateSliderPosition(scale) {
        const scaleSlider = document.querySelector('#scaleSlider');
        const sliderValue = document.querySelector('#sliderValue');
        if (scaleSlider) {
            scaleSlider.value = scale;
        }
        if (sliderValue) {
            sliderValue.textContent = Math.round(scale * 100) + '%';
        }
    }
    
    updateSizeInputs(width, height) {
        const widthInput = document.querySelector('#widthInput');
        const heightInput = document.querySelector('#heightInput');
        if (widthInput) widthInput.value = width;
        if (heightInput) heightInput.value = height;
    }
    
    updateActivePreset(activeButton) {
        const presetButtons = document.querySelectorAll('.preset-scale-btn');
        presetButtons.forEach(btn => btn.classList.remove('active'));
        activeButton.classList.add('active');
    }
    
    updatePresetSelection(scale) {
        const presetButtons = document.querySelectorAll('.preset-scale-btn');
        presetButtons.forEach(btn => {
            btn.classList.remove('active');
            if (Math.abs(parseFloat(btn.dataset.scale) - scale) < 0.01) {
                btn.classList.add('active');
            }
        });
    }
    
    updateSliderAndPresets(width, height) {
        const scale = width / this.originalWidth;
        this.updateSliderPosition(scale);
        this.updatePresetSelection(scale);
    }
    
    confirmScale() {
        console.log('确认图片缩放');
        
        // 确保目标图片存在
        if (!this.scaleTargetImage) {
            console.error('缩放目标图片不存在，无法确认缩放');
            this.closeScaleDialog();
            return;
        }
        
        // 移除预览标识
        this.scaleTargetImage.classList.remove('scale-preview');
        
        // 标记为有更改
        this.hasUnsavedChanges = true;
        this.updateSaveButtonState();
        
        // 关闭对话框
        this.closeScaleDialog();
        
        console.log('图片缩放已确认，新尺寸:', this.scaleTargetImage.offsetWidth, 'x', this.scaleTargetImage.offsetHeight);
    }
    
    cancelScale() {
        console.log('取消图片缩放');
        
        // 确保目标图片存在
        if (!this.scaleTargetImage) {
            console.error('缩放目标图片不存在，无法取消缩放');
            this.closeScaleDialog();
            return;
        }
        
        // 恢复原始尺寸
        this.scaleTargetImage.style.width = this.originalWidth + 'px';
        this.scaleTargetImage.style.height = this.originalHeight + 'px';
        
        // 移除预览标识
        this.scaleTargetImage.classList.remove('scale-preview');
        
        // 更新覆盖层
        this.updateOverlayPosition();
        
        // 关闭对话框
        this.closeScaleDialog();
        
        console.log('图片缩放已取消，恢复原始尺寸:', this.originalWidth, 'x', this.originalHeight);
    }
    
    closeScaleDialog() {
        const dialog = document.querySelector('.scale-dialog-overlay');
        if (dialog) {
            // 移除ESC键监听器
            document.removeEventListener('keydown', this.scaleDialogKeyHandler);
            
            // 移除对话框
            dialog.remove();
            
            console.log('缩放对话框已关闭');
        }
        
        // 清理缩放相关引用
        this.scaleTargetImage = null;
        this.originalWidth = null;
        this.originalHeight = null;
        this.originalAspectRatio = null;
    }
    
    copyImage() {
        if (this.selectedImage) {
            const newImg = this.selectedImage.cloneNode(true);
            this.selectedImage.parentNode.insertBefore(newImg, this.selectedImage.nextSibling);
            
            // 为新图片设置完整的编辑功能
            this.setupImageEditingForElement(newImg);
            
            // 标记为有未保存的更改
            this.hasUnsavedChanges = true;
            this.updateSaveButtonState();
        }
    }
    
    // === 元素插入功能 ===
    insertElement(tagName) {
        const element = this.previewDoc.createElement(tagName);
        
        switch (tagName) {
            case 'h1':
            case 'h2':
            case 'h3':
            case 'h4':
            case 'h5':
            case 'h6':
                element.textContent = '点击编辑标题';
                element.setAttribute('contenteditable', 'true');
                break;
            case 'p':
                element.textContent = '点击编辑段落内容';
                element.setAttribute('contenteditable', 'true');
                break;
            case 'div':
                element.textContent = '点击编辑内容';
                element.setAttribute('contenteditable', 'true');
                element.style.minHeight = '50px';
                element.style.border = '1px dashed #ccc';
                element.style.padding = '10px';
                break;
        }
        
        // 插入到当前选中位置或页面末尾
        if (this.selectedElement) {
            this.selectedElement.parentNode.insertBefore(element, this.selectedElement.nextSibling);
        } else {
            // 插入到上传区域前面
            const uploadArea = this.previewDoc.querySelector('.image-upload-area');
            if (uploadArea) {
                uploadArea.parentNode.insertBefore(element, uploadArea);
            } else {
                this.previewDoc.body.appendChild(element);
            }
        }
        
        // 设置拖放功能
        element.setAttribute('draggable', 'true');
        element.addEventListener('dragstart', (e) => this.handleDragStart(e));
        element.addEventListener('dragend', (e) => this.handleDragEnd(e));
        
        // 聚焦到新元素
        element.focus();
        
        // 标记为有未保存的更改
        this.hasUnsavedChanges = true;
        this.updateSaveButtonState();
    }
}

// 初始化可视化编辑器
const visualEditor = new VisualEditor();
window.visualEditor = visualEditor;

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    conditionalClearDialogShown = false;
    initializeEditors();
    updatePreview();
    if (modalScaleOutput && modalPreviewScaleRange) {
        updateScaleOutput(modalPreviewScaleRange.value);
    }
    
    // 初始化可视化编辑功能
    setupVisualEditingUI();
    
    // Handle window resize events
    window.addEventListener('resize', debounce(() => {
        // Refresh editors after resize
        if (htmlEditor) htmlEditor.refresh();
        if (cssEditor) cssEditor.refresh();
        if (jsEditor) jsEditor.refresh();
        
        // Reapply layout preferences if needed
        if (window.innerWidth > 900) {
            applyLayoutPreferences();
        }
    }, 250));
});

// 设置可视化编辑UI
function setupVisualEditingUI() {
    // 在右侧控制区域添加编辑按钮
    const controlsContainer = document.querySelector('.controls');
    if (controlsContainer) {
        const editButton = document.createElement('button');
        editButton.id = 'toggleEditModeBtn';
        editButton.className = 'material-button raised';
        editButton.title = '进入可视化编辑模式';
        editButton.innerHTML = `
            <span class="material-icons" id="editModeIcon">edit</span>
            <span id="editModeText" style="margin-left: 4px;">编辑</span>
        `;
        
        editButton.addEventListener('click', async () => {
            // 显示加载状态
            visualEditor.showLoadingState();
            
            // 短暂延迟，让用户看到加载状态
            await new Promise(resolve => setTimeout(resolve, 200));
            
            visualEditor.toggleEditMode();
        });
        
        // 插入到第一个位置
        controlsContainer.insertBefore(editButton, controlsContainer.firstChild);
        
        // 添加编辑工具栏
        const previewPane = document.getElementById('previewPane');
        const toolbar = document.createElement('div');
        toolbar.className = 'preview-edit-toolbar';
        toolbar.innerHTML = `
            <div class="toolbar-group">
                <button class="material-button toolbar-btn" onclick="visualEditor.execCommand('bold')" id="toolbarBold" title="粗体">
                    <strong>B</strong>
                </button>
                <button class="material-button toolbar-btn" onclick="visualEditor.execCommand('italic')" id="toolbarItalic" title="斜体">
                    <em>I</em>
                </button>
                <button class="material-button toolbar-btn" onclick="visualEditor.execCommand('underline')" title="下划线">
                    <u>U</u>
                </button>
            </div>
            <div class="toolbar-group">
                <button class="material-button toolbar-btn" onclick="visualEditor.changeTextColor()" title="文字颜色">
                    色
                </button>
                <button class="material-button toolbar-btn" onclick="visualEditor.changeBackgroundColor()" title="背景颜色">
                    背景
                </button>
            </div>
            <div class="toolbar-group">
                <button class="material-button toolbar-btn" onclick="visualEditor.insertLink()" title="插入链接">
                    链接
                </button>
                <button class="material-button toolbar-btn" onclick="visualEditor.changeFontSize()" title="字体大小">
                    字号
                </button>
            </div>
            <div class="toolbar-group">
                <button class="material-button toolbar-btn" onclick="visualEditor.uploadNewImage()" title="上传图片">
                    📷
                </button>
                <button class="material-button toolbar-btn" onclick="visualEditor.insertElement('h2')" title="插入标题">
                    H2
                </button>
                <button class="material-button toolbar-btn" onclick="visualEditor.insertElement('p')" title="插入段落">
                    P
                </button>
            </div>
            <div class="toolbar-group">
                <button class="material-button toolbar-btn" onclick="visualEditor.execCommand('removeFormat')" title="清除格式">
                    清除
                </button>
                <button class="material-button toolbar-btn" onclick="visualEditor.execCommand('undo')" title="撤销">
                    撤销
                </button>
            </div>
        `;
        
        previewPane.appendChild(toolbar);
        
        // 添加编辑状态指示器
        const indicator = document.createElement('div');
        indicator.className = 'edit-mode-indicator';
        indicator.textContent = '编辑模式';
        previewPane.appendChild(indicator);
    }
}