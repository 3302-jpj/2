/**
 * 洛阳桥数字档案 - 主脚本
 * 修复版本：修复变量重复声明、函数重复调用、未定义变量等问题
 */

// 全局图表实例存储
let timelineChart = null;
let oysterChart = null;
let tideChart = null;
let visitorChart = null;
let oysterGrowthChart = null;
let weatheringRadarChart = null;
let heatmapAnimationFrame = null;

// 动画控制标志
let isHeatmapPlaying = true;

// 页面完全加载后初始化
document.addEventListener('DOMContentLoaded', function() {
    console.log('洛阳桥数字档案初始化开始...');
    
    // 【新增】创建高科技粒子背景
    createParticleField();
    
    // 【新增】创建数据流效果
    createDataStream();
    
    // 0. 【新增】延迟初始化 model-viewer，确保自定义元素已注册
    setTimeout(() => {
        initModelViewers();
    }, 100);
    
    // 1. 初始化侧边栏导航
    initNavigation();
    
    // 2. 初始化动态数据更新
    initDynamicData();
    
    // 3. 初始化所有面板图表
    initPanel1Charts();
    initPanel2();
    initPanel3();
    initPanel4();
    
    // 4. 更新时间显示
    updateTimeDisplay();
    setInterval(updateTimeDisplay, 1000);
    
    // 5. 窗口尺寸变化时调整图表
    window.addEventListener('resize', handleWindowResize);
    
    // 6. 初始化增强潮汐模拟
    initEnhancedTideSimulation();
    
    // 7. 初始化卷帘控制
    setTimeout(() => {
        initSwipeControl();
    }, 500);
    
    // 8. 初始化码头模态框（从 main.js 导出）
    setTimeout(() => {
        if (typeof window.initWharfModal === 'function') {
            window.initWharfModal();
        } else {
            console.warn('⚠️ initWharfModal 函数未加载');
        }
    }, 300);
    
    console.log('洛阳桥数字档案初始化完成');
});

/**
 * 时间显示更新（修复：原代码缺失此函数）
 */
function updateTimeDisplay() {
    const timeDisplay = document.getElementById('timeDisplay');
    if (timeDisplay) {
        const now = new Date();
        const formatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
        timeDisplay.textContent = formatted;
    }
}

/**
 * 窗口尺寸变化处理（修复：原代码缺失此函数）
 */
function handleWindowResize() {
    const charts = [timelineChart, oysterChart, tideChart, visitorChart, oysterGrowthChart, weatheringRadarChart];
    charts.forEach(chart => {
        if (chart && typeof chart.resize === 'function') {
            chart.resize();
        }
    });
}

/**
 * 显示提示消息（修复：原代码缺失此函数）
 */
function showToast(message, type = 'info') {
    // 创建 toast 元素
    const toast = document.createElement('div');
    toast.className = `toast-message toast-${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: ${type === 'success' ? 'rgba(46, 125, 94, 0.95)' : type === 'error' ? 'rgba(231, 76, 60, 0.95)' : 'rgba(52, 73, 94, 0.95)'};
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        font-size: 14px;
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        backdrop-filter: blur(10px);
        border-left: 4px solid ${type === 'success' ? '#2ecc71' : type === 'error' ? '#e74c3c' : '#3498db'};
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// 添加动画样式（如果不存在）
if (!document.querySelector('#toast-animation-style')) {
    const style = document.createElement('style');
    style.id = 'toast-animation-style';
    style.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
}

/**
 * 【新增】创建高科技粒子场背景
 */
function createParticleField() {
    const mapContainer = document.getElementById('mapContainer');
    if (!mapContainer) return;
    
    // 检查是否已存在粒子场
    if (document.getElementById('particleField')) return;
    
    // 创建粒子容器
    const particleField = document.createElement('div');
    particleField.className = 'particle-field';
    particleField.id = 'particleField';
    mapContainer.appendChild(particleField);
    
    // 生成随机粒子
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        // 随机位置和动画参数
        const left = Math.random() * 100;
        const top = Math.random() * 100 + 100;
        const delay = Math.random() * 15;
        const duration = 15 + Math.random() * 10;
        const size = 2 + Math.random() * 4;
        
        particle.style.left = left + '%';
        particle.style.top = top + '%';
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        particle.style.animationDelay = delay + 's';
        particle.style.animationDuration = duration + 's';
        
        particleField.appendChild(particle);
    }
}

/**
 * 【新增】创建数据流效果
 */
function createDataStream() {
    const mapContainer = document.getElementById('mapContainer');
    if (!mapContainer) return;
    
    // 检查是否已存在数据流
    if (mapContainer.querySelectorAll('.data-stream').length > 0) return;
    
    // 生成数据流
    for (let i = 0; i < 8; i++) {
        const stream = document.createElement('div');
        stream.className = 'data-stream';
        
        // 随机位置和参数
        const left = 10 + Math.random() * 80;
        const delay = Math.random() * 4;
        const duration = 3 + Math.random() * 2;
        
        stream.style.left = left + '%';
        stream.style.animationDelay = delay + 's';
        stream.style.animationDuration = duration + 's';
        
        mapContainer.appendChild(stream);
    }
}

/**
 * 侧边栏导航切换
 */
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-menu li');
    const panels = document.querySelectorAll('.panel');
    
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            // 移除所有active类
            navItems.forEach(li => li.classList.remove('active'));
            panels.forEach(p => p.classList.remove('active'));
            
            // 给当前点击添加active
            this.classList.add('active');
            
            // 获取对应的面板id
            const targetId = this.getAttribute('data-panel');
            const targetPanel = document.getElementById(targetId);
            if (targetPanel) {
                targetPanel.classList.add('active');
            }
            
            // 面板切换时的额外处理
            if (targetId === 'panel2') {
                setTimeout(() => {
                    const modelViewer = document.getElementById('bridgeModelViewer');
                    if (modelViewer) {
                        console.log('🔄 切换到面板 2，检查桥梁模型...');
                        modelViewer.style.visibility = 'visible';
                        if (typeof modelViewer.resize === 'function') {
                            modelViewer.resize();
                        }
                    }
                }, 300);
            } else if (targetId === 'panel3') {
                console.log('切换到面板 3，检查石像模型...');
                setTimeout(() => {
                    initPanel3StatueModelThreeJS();
                }, 300);
            }
        });
    });
}

/**
 * 动态数据更新（侧边栏数字）
 */
function initDynamicData() {
    const pierEl = document.getElementById('valPier');
    const steleEl = document.getElementById('valStele');
    const visitorsEl = document.getElementById('valVisitors');
    const tideEl = document.getElementById('valTide');
    
    if (!pierEl || !steleEl || !visitorsEl || !tideEl) return;
    
    let basePier = 44;
    let baseStele = 126;
    let baseVisitors = 21.3;
    let baseTide = 476;
    
    function updateAllValues() {
        // 桥墩: 44 上下浮动
        let deltaPier = Math.floor(Math.random() * 5) - 2;
        basePier = Math.min(48, Math.max(40, basePier + deltaPier));
        pierEl.textContent = basePier;
        
        // 碑刻: 126 附近浮动
        let deltaStele = Math.floor(Math.random() * 7) - 3;
        baseStele = Math.min(138, Math.max(115, baseStele + deltaStele));
        steleEl.textContent = baseStele;
        
        // 今日客流
        let deltaVis = (Math.random() * 1.2) - 0.6;
        baseVisitors = +(baseVisitors + deltaVis).toFixed(1);
        baseVisitors = Math.min(26.5, Math.max(17.0, baseVisitors));
        visitorsEl.textContent = baseVisitors.toFixed(1);
        
        // 潮汐
        let deltaTide = Math.floor(Math.random() * 21) - 10;
        baseTide = baseTide + deltaTide;
        baseTide = Math.min(530, Math.max(430, baseTide));
        tideEl.textContent = baseTide;
        
        // 数字闪动效果
        [pierEl, steleEl, visitorsEl, tideEl].forEach(el => {
            el.style.transition = 'text-shadow 0.15s';
            el.style.textShadow = '0 0 20px #9ee0ff, 0 0 30px #0077ff';
            setTimeout(() => {
                el.style.textShadow = '';
            }, 200);
        });
    }
    
    setInterval(updateAllValues, 3000);
    setTimeout(updateAllValues, 500);
}

/**
 * 面板1图表初始化
 */
function initPanel1Charts() {
    // 历史修葺时间轴图表
    const timelineDom = document.getElementById('timelineChart');
    if (timelineDom && typeof echarts !== 'undefined') {
        timelineChart = echarts.init(timelineDom);
        
        const years = ['北宋', '南宋', '元', '明', '清', '民国', '现代'];
        const majorRepair = [8, 12, 7, 43, 135, 26, 18];
        const minorRepair = [3, 9, 5, 22, 72, 15, 9];
        const cumulative = [11, 20, 27, 70, 205, 241, 259];
        
        timelineChart.setOption({
            tooltip: {
                trigger: 'axis',
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                borderColor: '#b76e4b',
                borderWidth: 2,
                textStyle: { color: '#3a2a1f', fontSize: 13 }
            },
            legend: {
                data: ['大修次数', '小修次数', '累积修葺'],
                textStyle: { color: '#efe6d7', fontSize: 13 },
                bottom: 5
            },
            xAxis: {
                type: 'category',
                data: years,
                axisLabel: { fontWeight: 'bold', color: '#efe6d7', fontSize: 12 },
                axisLine: { lineStyle: { color: '#cfa776' } }
            },
            yAxis: [{
                type: 'value',
                name: '修葺次数',
                axisLabel: { color: '#efe6d7', fontSize: 11 },
                splitLine: { lineStyle: { color: 'rgba(207, 167, 118, 0.2)', type: 'dashed' } }
            }, {
                type: 'value',
                name: '累积次数',
                axisLabel: { color: '#efe6d7', fontSize: 11 },
                splitLine: { show: false }
            }],
            series: [
                {
                    name: '大修次数',
                    type: 'bar',
                    data: majorRepair,
                    itemStyle: {
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            { offset: 0, color: '#d48c6e' },
                            { offset: 1, color: '#b56a4b' }
                        ]),
                        borderRadius: [6, 6, 0, 0]
                    },
                    barWidth: 18,
                    label: { show: true, position: 'top', color: '#ffe4c4', fontSize: 11 }
                },
                {
                    name: '小修次数',
                    type: 'bar',
                    data: minorRepair,
                    itemStyle: {
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            { offset: 0, color: '#f0d8a8' },
                            { offset: 1, color: '#e5c28e' }
                        ]),
                        borderRadius: [6, 6, 0, 0]
                    },
                    barWidth: 18,
                    label: { show: true, position: 'top', color: '#fff8dc', fontSize: 11 }
                },
                {
                    name: '累积修葺',
                    type: 'line',
                    yAxisIndex: 1,
                    data: cumulative,
                    smooth: true,
                    symbol: 'circle',
                    symbolSize: 10,
                    lineStyle: { color: '#a3d0c0', width: 4 },
                    areaStyle: {
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            { offset: 0, color: 'rgba(163, 208, 192, 0.3)' },
                            { offset: 1, color: 'rgba(163, 208, 192, 0.05)' }
                        ])
                    }
                }
            ]
        });
    }
}

/**
 * 面板2 - 解码匠心初始化
 */
function initPanel2() {
    console.log('初始化面板2...');
    
    // 初始化牡蛎密度图表
    initOysterChart();
    
    // 初始化潮汐图表
    initTideChart();
    
    // 初始化牡蛎生长迷你图表
    initOysterGrowthChart();
    
    // 初始化筏形基础动画
    initFoundationAnimation();
    
    // 初始化浮运架梁动画
    initFloatingAnimation();
    
    // 初始化桥梁模型
    initBridgeModelViewer();
    
    // 初始化技术标签交互
    initTechTagsInteraction();
    
    // 初始化桥梁视角控制
    initBridgeViewControls();
}

/**
 * 牡蛎密度图表
 */
function initOysterChart() {
    const chartDom = document.getElementById('oysterChart');
    if (!chartDom || typeof echarts === 'undefined') return;
    
    oysterChart = echarts.init(chartDom);
    oysterChart.setOption({
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: ['1 年', '3 年', '5 年', '10 年', '20 年', '50 年'] },
        yAxis: { type: 'value', name: '密度 (个/m²)' },
        series: [{
            data: [50, 210, 290, 310, 320, 325],
            type: 'line',
            smooth: true,
            lineStyle: { color: '#24755c', width: 4 },
            areaStyle: { opacity: 0.3 },
            symbol: 'circle',
            symbolSize: 8
        }]
    });
}

/**
 * 潮汐图表
 */
function initTideChart() {
    const chartDom = document.getElementById('tideChart');
    if (!chartDom || typeof echarts === 'undefined') return;
    
    tideChart = echarts.init(chartDom);
    tideChart.setOption({
        tooltip: { trigger: 'axis' },
        xAxis: { data: ['0:00', '4:00', '8:00', '12:00', '16:00', '20:00'] },
        yAxis: { type: 'value', name: '潮位 (mm)' },
        series: [{
            data: [120, 430, 320, 210, 470, 180],
            type: 'line',
            smooth: true,
            lineStyle: { color: '#2f6396', width: 4 },
            areaStyle: { opacity: 0.3 },
            markArea: {
                data: [[{ xAxis: '8:00' }, { xAxis: '12:00' }]],
                itemStyle: { color: 'rgba(255, 173, 51, 0.25)' }
            }
        }]
    });
}

/**
 * 牡蛎生长迷你图表
 */
function initOysterGrowthChart() {
    const chartDom = document.getElementById('oysterGrowthChart');
    if (!chartDom || typeof echarts === 'undefined') return;
    
    oysterGrowthChart = echarts.init(chartDom);
    const years = [0, 0.5, 1, 2, 3, 5, 10, 20];
    const density = [0, 25, 50, 150, 220, 280, 310, 320];
    
    oysterGrowthChart.setOption({
        grid: { left: '10%', right: '8%', top: '15%', bottom: '10%' },
        xAxis: { type: 'category', data: years.map(y => y + '年') },
        yAxis: { type: 'value', name: '密度 (个/m²)' },
        series: [{
            data: density,
            type: 'line',
            smooth: true,
            lineStyle: { color: '#24755c', width: 3 },
            areaStyle: { opacity: 0.2 }
        }]
    });
}

/**
 * 筏形基础动画
 */
function initFoundationAnimation() {
    const canvas = document.getElementById('foundationCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let time = 0;
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // 绘制地基
        ctx.fillStyle = '#8b7355';
        ctx.fillRect(0, 80, canvas.width, 40);
        
        // 绘制抛石
        for (let i = 0; i < 20; i++) {
            const x = (i * 20 + Math.sin(time * 0.5 + i) * 5) % canvas.width;
            const y = 75 + Math.sin(time + i) * 3;
            const size = 5 + Math.sin(time * 0.3 + i) * 3;
            
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fillStyle = `hsl(${30 + i * 5}, 40%, ${40 + i}%)`;
            ctx.fill();
        }
        
        // 绘制桥墩
        ctx.fillStyle = '#b76e4b';
        ctx.fillRect(canvas.width / 2 - 15, 40, 30, 40);
        
        time += 0.02;
        requestAnimationFrame(animate);
    }
    
    animate();
}

/**
 * 浮运架梁动画
 */
function initFloatingAnimation() {
    const canvas = document.getElementById('floatingCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let time = 0;
    let waterLevel = 80;
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // 潮汐涨落
        waterLevel = 80 + Math.sin(time * 0.5) * 10;
        const stoneY = 60 + Math.sin(time * 0.5) * 10;
        
        // 绘制水面
        ctx.fillStyle = 'rgba(74, 160, 181, 0.4)';
        ctx.fillRect(0, waterLevel - 20, canvas.width, 40);
        
        // 绘制石板
        ctx.fillStyle = '#a8a8a8';
        ctx.fillRect(canvas.width / 2 - 30, stoneY, 60, 15);
        
        time += 0.015;
        requestAnimationFrame(animate);
    }
    
    animate();
}

/**
 * 桥梁 3D 模型初始化
 */
function initBridgeModelViewer() {
    const modelViewer = document.getElementById('bridgeModelViewer');
    if (!modelViewer) return;
    
    modelViewer.addEventListener('load', () => {
        console.log('洛阳桥 3D 模型加载成功');
        showToast('洛阳桥 3D 模型加载完成', 'success');
    });
    
    modelViewer.addEventListener('error', () => {
        console.error('洛阳桥 3D 模型加载失败');
        showToast('模型加载失败，请检查 model/luoyangq.glb 文件', 'error');
    });
}

/**
 * 【新增】统一初始化所有 model-viewer 组件
 * 解决模型加载完成但不显示的问题
 */
function initModelViewers() {
    console.log('🚀 开始初始化 3D 模型查看器...');
    
    // 桥梁模型
    const bridgeViewer = document.getElementById('bridgeModelViewer');
    if (bridgeViewer) {
        console.log('✅ 找到桥梁模型元素');
        
        bridgeViewer.style.visibility = 'visible';
        bridgeViewer.style.display = 'block';
        bridgeViewer.style.opacity = '1';
        
        bridgeViewer.addEventListener('load', (e) => {
            console.log('✅ 桥梁模型加载成功:', e.detail?.url);
            setTimeout(() => {
                if (bridgeViewer.cameraOrbit) {
                    bridgeViewer.cameraOrbit = '45deg 60deg 120%';
                }
            }, 500);
        });
        
        bridgeViewer.addEventListener('error', (e) => {
            console.error('❌ 桥梁模型加载失败:', e.detail);
            showToast('桥梁模型加载失败', 'error');
        });
    } else {
        console.warn('⚠️ 未找到桥梁模型元素');
    }
    
    // 石像模型
    const statueViewer = document.getElementById('statueModelViewer');
    if (statueViewer) {
        console.log('✅ 找到石像模型元素');
        
        statueViewer.style.visibility = 'visible';
        statueViewer.style.display = 'block';
        statueViewer.style.opacity = '1';
        
        statueViewer.addEventListener('load', (e) => {
            console.log('✅ 石像模型加载成功:', e.detail?.url);
            setTimeout(() => {
                if (statueViewer.cameraOrbit) {
                    statueViewer.cameraOrbit = '0deg 75deg 105%';
                }
            }, 500);
        });
        
        statueViewer.addEventListener('error', (e) => {
            console.error('❌ 石像模型加载失败:', e.detail);
            showToast('石像模型加载失败', 'error');
        });
    } else {
        console.warn('⚠️ 未找到石像模型元素');
    }
}

/**
 * 技术标签交互
 */
function initTechTagsInteraction() {
    const techTags = document.querySelectorAll('.tech-tag');
    const modelViewer = document.getElementById('bridgeModelViewer');
    
    techTags.forEach(tag => {
        tag.addEventListener('click', function() {
            techTags.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            const target = this.dataset.target;
            if (modelViewer && modelViewer.cameraOrbit) {
                switch(target) {
                    case 'foundation':
                        modelViewer.cameraOrbit = '0deg 75deg 100%';
                        break;
                    case 'oyster':
                        modelViewer.cameraOrbit = '90deg 70deg 90%';
                        break;
                    case 'floating':
                        modelViewer.cameraOrbit = '45deg 50deg 110%';
                        break;
                }
            }
        });
    });
}

/**
 * 桥梁视角控制
 */
function initBridgeViewControls() {
    const viewBtns = document.querySelectorAll('.viewer-container .view-btn');
    const modelViewer = document.getElementById('bridgeModelViewer');
    
    viewBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            viewBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const view = this.dataset.view;
            if (modelViewer && modelViewer.cameraOrbit) {
                switch(view) {
                    case 'full':
                        modelViewer.cameraOrbit = '45deg 60deg 120%';
                        break;
                    case 'foundation':
                        modelViewer.cameraOrbit = '0deg 75deg 100%';
                        break;
                    default:
                        modelViewer.cameraOrbit = '45deg 60deg 120%';
                        break;
                }
            }
        });
    });
}

/**
 * 面板3 - 石上史诗初始化
 */
function initPanel3() {
    console.log('初始化面板3...');
    
    // 初始化日期显示
    updateDateDisplay();
    setInterval(updateDateDisplay, 1000);
    
    // 初始化诊断标签
    initDiagnosticTabs();
    
    // 初始化病因分析标签
    initCauseTabs();
    
    // 初始化视角控制
    initStatueViewControls();
    
    // 初始化客流图表
    initVisitorChart();
    
    // 初始化热力图动画
    initHeatmapAnimation();
    
    // 初始化时间段切换
    initPeriodSelector();
    
    // 初始化时间轴
    initTimeline();
    
    // 初始化石像3D模型 (使用 ThreeModelViewer)
    initStatueModelViewer();
    
    // 初始化桥梁健康监测数据
    initBridgeHealthMonitoring();
    
    // 初始化风化演变时间轴动画
    initWeatheringTimelineAnimation();
    
    // 初始化实时数据更新
    startRealtimeDataUpdate();
    
    // 初始化风化程度雷达图
    initWeatheringRadarChart();
    
    // 初始化历史照片轮播
    initHistoricalSlideshow();
}

/**
 * 日期显示更新
 */
function updateDateDisplay() {
    const dateEl = document.getElementById('liveDate');
    if (dateEl) {
        const now = new Date();
        const formatted = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
        dateEl.textContent = `实时监测 · ${formatted}`;
    }
}

/**
 * 诊断标签切换
 */
function initDiagnosticTabs() {
    const tabs = document.querySelectorAll('.tab-item');
    const contents = document.querySelectorAll('.diagnostic-content');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.dataset.tab;
            
            tabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            contents.forEach(content => content.classList.remove('active'));
            
            if (tabId === 'status') {
                document.getElementById('statusContent')?.classList.add('active');
            } else if (tabId === 'cause') {
                document.getElementById('causeContent')?.classList.add('active');
            } else if (tabId === 'protection') {
                document.getElementById('protectionContent')?.classList.add('active');
            }
        });
    });
}

/**
 * 病因分析标签切换
 */
function initCauseTabs() {
    const causeBtns = document.querySelectorAll('.cause-btn');
    const causePanels = document.querySelectorAll('.cause-panel');
    
    causeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const cause = this.dataset.cause;
            
            causeBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            causePanels.forEach(panel => panel.classList.remove('active'));
            
            if (cause === 'physical') {
                document.getElementById('physicalPanel')?.classList.add('active');
            } else if (cause === 'chemical') {
                document.getElementById('chemicalPanel')?.classList.add('active');
            } else if (cause === 'biological') {
                document.getElementById('biologicalPanel')?.classList.add('active');
            }
        });
    });
}

/**
 * 石像视角控制
 */
function initStatueViewControls() {
    const viewBtns = document.querySelectorAll('.viewer-container .view-btn');
    const modelViewer = document.getElementById('statueModelViewer');
    
    viewBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            viewBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const view = this.dataset.view;
            if (modelViewer && modelViewer.cameraOrbit) {
                switch(view) {
                    case 'full':
                        modelViewer.cameraOrbit = '0deg 75deg 105%';
                        break;
                    case 'face':
                        modelViewer.cameraOrbit = '0deg 60deg 60%';
                        break;
                    case 'chest':
                        modelViewer.cameraOrbit = '0deg 70deg 80%';
                        break;
                    case 'base':
                        modelViewer.cameraOrbit = '0deg 85deg 90%';
                        break;
                    default:
                        modelViewer.cameraOrbit = '0deg 75deg 105%';
                        break;
                }
            }
        });
    });
}

/**
 * 客流图表
 */
function initVisitorChart() {
    const chartDom = document.getElementById('visitorChart');
    if (!chartDom || typeof echarts === 'undefined') return;
    
    visitorChart = echarts.init(chartDom);
    
    const hours = ['9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];
    const data = [3.2, 7.8, 12.6, 18.3, 21.5, 23.1, 19.4, 14.2, 9.8, 5.2, 2.1];
    
    visitorChart.setOption({
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: hours },
        yAxis: { type: 'value', name: '游客量 (千人)' },
        series: [{
            data: data,
            type: 'line',
            smooth: true,
            lineStyle: { color: '#b76e4b', width: 3 },
            areaStyle: { opacity: 0.2 },
            symbol: 'circle',
            symbolSize: 8,
            markPoint: {
                data: [{ type: 'max', name: '峰值' }],
                symbolSize: 50
            }
        }]
    });
    
    // 存储不同时段的数据
    visitorChart.__periodData = {
        today: [3.2, 7.8, 12.6, 18.3, 21.5, 23.1, 19.4, 14.2, 9.8, 5.2, 2.1],
        week: [4.5, 8.2, 13.1, 17.8, 22.3, 24.5, 20.1, 15.3, 10.2, 6.1, 2.8],
        month: [3.8, 7.2, 11.5, 16.2, 20.8, 22.5, 18.9, 13.5, 8.9, 4.8, 1.9],
        year: [2.1, 5.5, 9.8, 14.2, 18.5, 19.8, 16.2, 11.5, 7.2, 3.5, 1.2]
    };
}

/**
 * 热力图动画
 */
function initHeatmapAnimation() {
    const canvas = document.getElementById('heatmapCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width;
    canvas.height = height;
    
    let time = 0;
    
    function drawHeatmap(timestamp) {
        if (!isHeatmapPlaying) {
            heatmapAnimationFrame = requestAnimationFrame(drawHeatmap);
            return;
        }
        
        ctx.clearRect(0, 0, width, height);
        
        // 创建渐变
        const gradient = ctx.createLinearGradient(0, 0, width, 0);
        gradient.addColorStop(0, '#3498db');
        gradient.addColorStop(0.3, '#5dade2');
        gradient.addColorStop(0.5, '#f1c40f');
        gradient.addColorStop(0.7, '#e67e22');
        gradient.addColorStop(1, '#e74c3c');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
        
        // 添加动画光点
        const t = timestamp / 1000;
        const waveX = (Math.sin(t * 0.8) + 1) / 2 * width;
        
        ctx.beginPath();
        ctx.arc(waveX, height / 2, 25, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(waveX, height / 2, 12, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.fill();
        
        heatmapAnimationFrame = requestAnimationFrame(drawHeatmap);
    }
    
    heatmapAnimationFrame = requestAnimationFrame(drawHeatmap);
    
    // 播放按钮控制
    const playBtn = document.getElementById('playHeatmapBtn');
    if (playBtn) {
        playBtn.addEventListener('click', function() {
            isHeatmapPlaying = !isHeatmapPlaying;
            this.innerHTML = isHeatmapPlaying ? '<i class="fas fa-pause"></i> 暂停' : '<i class="fas fa-play"></i> 播放';
        });
    }
}

/**
 * 时间段切换
 */
function initPeriodSelector() {
    const periodBtns = document.querySelectorAll('.period-btn');
    
    periodBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            periodBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const period = this.dataset.period;
            
            if (visitorChart && visitorChart.__periodData && visitorChart.__periodData[period]) {
                visitorChart.setOption({
                    series: [{
                        data: visitorChart.__periodData[period],
                        animation: true,
                        animationDuration: 500
                    }]
                });
            }
        });
    });
}

/**
 * 时间轴交互
 */
function initTimeline() {
    const timelinePoints = document.querySelectorAll('.timeline-point');
    const progressBar = document.querySelector('.timeline-progress');
    
    timelinePoints.forEach((point, index) => {
        point.addEventListener('click', function() {
            timelinePoints.forEach(p => p.classList.remove('active'));
            this.classList.add('active');
            
            if (progressBar) {
                const percent = (index / (timelinePoints.length - 1)) * 100;
                progressBar.style.width = `${percent}%`;
            }
        });
    });
}

/**
 * 石像3D模型初始化
 */
function initStatueModelViewer() {
    const modelViewer = document.getElementById('statueModelViewer');
    if (!modelViewer) return;
    
    modelViewer.addEventListener('load', () => {
        console.log('石将军3D模型加载成功');
        showToast('石将军3D模型加载完成', 'success');
    });
    
    modelViewer.addEventListener('error', () => {
        console.error('石将军3D模型加载失败');
        showToast('模型加载失败，请检查 model/yveguang.glb 文件', 'error');
    });
}

/**
 * 风化程度雷达图
 */
function initWeatheringRadarChart() {
    const canvas = document.getElementById('weatheringRadarChart');
    if (!canvas || typeof echarts === 'undefined') return;
    
    weatheringRadarChart = echarts.init(canvas);
    
    weatheringRadarChart.setOption({
        radar: {
            indicator: [
                { name: '裂纹密度', max: 100 },
                { name: '表面剥落', max: 100 },
                { name: '颜色褪变', max: 100 },
                { name: '微生物覆盖', max: 100 },
                { name: '结构稳定性', max: 100 },
                { name: '孔隙率', max: 100 }
            ],
            shape: 'circle'
        },
        series: [{
            type: 'radar',
            data: [
                { value: [75, 68, 82, 45, 60, 58], name: '面部' },
                { value: [52, 48, 55, 38, 70, 45], name: '躯干' },
                { value: [85, 78, 88, 62, 55, 72], name: '衣纹' },
                { value: [28, 25, 32, 20, 85, 18], name: '基座' }
            ],
            areaStyle: { opacity: 0.2 }
        }]
    });
}

/**
 * 历史照片轮播
 */
function initHistoricalSlideshow() {
    const slides = document.querySelectorAll('.slide-item');
    const prevBtn = document.getElementById('slidePrevBtn');
    const nextBtn = document.getElementById('slideNextBtn');
    const indicatorsContainer = document.getElementById('slideshowIndicators');
    
    if (slides.length === 0) return;
    
    let currentSlide = 0;
    let slideInterval;
    
    // 创建指示器
    if (indicatorsContainer) {
        indicatorsContainer.innerHTML = '';
        slides.forEach((_, index) => {
            const indicator = document.createElement('div');
            indicator.className = 'indicator';
            if (index === 0) indicator.classList.add('active');
            indicator.addEventListener('click', () => goToSlide(index));
            indicatorsContainer.appendChild(indicator);
        });
    }
    
    const indicators = document.querySelectorAll('.indicator');
    
    function showSlide(index) {
        slides.forEach(slide => slide.classList.remove('active'));
        indicators.forEach(indicator => indicator.classList.remove('active'));
        
        currentSlide = index;
        if (slides[currentSlide]) slides[currentSlide].classList.add('active');
        if (indicators[currentSlide]) indicators[currentSlide].classList.add('active');
    }
    
    function goToSlide(index) {
        clearInterval(slideInterval);
        showSlide(index);
        startAutoSlide();
    }
    
    function nextSlide() {
        let nextIndex = currentSlide + 1;
        if (nextIndex >= slides.length) nextIndex = 0;
        goToSlide(nextIndex);
    }
    
    function prevSlide() {
        let prevIndex = currentSlide - 1;
        if (prevIndex < 0) prevIndex = slides.length - 1;
        goToSlide(prevIndex);
    }
    
    function startAutoSlide() {
        clearInterval(slideInterval);
        slideInterval = setInterval(nextSlide, 5000);
    }
    
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);
    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    
    showSlide(0);
    startAutoSlide();
}

/**
 * 面板 4 - 诗与远方初始化
 */
function initPanel4() {
    console.log('初始化面板 4...');
    
    // 初始化诗词切换
    initPoemTabs();
    
    // 初始化步数滑块
    initStepSlider();
    
    // 初始化生成艺术
    initGenerativeArt();
    
    // 初始化足迹地图
    initFootprintMap();
    
    // 初始化实时数据流
    initLiveDataStream();
    
    // 初始化祝福墙
    initWishingWall();
    
    // 初始化诗人详情模态框
    initPoetDetailModal();
}

/**
 * 诗词切换
 */
function initPoemTabs() {
    const poemBtns = document.querySelectorAll('.poem-btn');
    const poemSlides = document.querySelectorAll('.poem-slide');
    
    poemBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            poemBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const era = this.dataset.era;
            poemSlides.forEach(slide => slide.classList.remove('active'));
            
            // 显示对应朝代的诗词幻灯片
            const targetSlide = document.getElementById(era + 'Poem');
            if (targetSlide) {
                targetSlide.classList.add('active');
                
                // 显示该朝代的第一首诗
                const firstPoem = targetSlide.querySelector('.poem-content');
                if (firstPoem) {
                    targetSlide.querySelectorAll('.poem-content').forEach(poem => {
                        poem.style.display = 'none';
                    });
                    firstPoem.style.display = 'block';
                    
                    // 添加左右切换按钮
                    addPoemNavigationButtons(targetSlide);
                }
            }
        });
    });
    
    // 为每个诗词幻灯片添加导航按钮
    poemSlides.forEach(slide => {
        addPoemNavigationButtons(slide);
    });
}

/**
 * 为诗词幻灯片添加左右切换按钮
 */
function addPoemNavigationButtons(slide) {
    // 检查是否已有导航按钮
    if (slide.querySelector('.poem-nav-buttons')) return;
    
    const poems = slide.querySelectorAll('.poem-content');
    if (poems.length <= 1) return;
    
    // 创建导航按钮容器
    const navContainer = document.createElement('div');
    navContainer.className = 'poem-nav-buttons';
    navContainer.innerHTML = `
        <button class="poem-nav-btn prev" title="上一首">
            <i class="fas fa-chevron-left"></i>
        </button>
        <button class="poem-nav-btn next" title="下一首">
            <i class="fas fa-chevron-right"></i>
        </button>
    `;
    
    slide.appendChild(navContainer);
    
    // 绑定切换事件
    const prevBtn = navContainer.querySelector('.prev');
    const nextBtn = navContainer.querySelector('.next');
    let currentIndex = 0;
    
    function showPoem(index) {
        poems.forEach((poem, i) => {
            poem.style.display = i === index ? 'block' : 'none';
        });
        currentIndex = index;
        
        if (prevBtn) prevBtn.style.opacity = index === 0 ? '0.5' : '1';
        if (nextBtn) nextBtn.style.opacity = index === poems.length - 1 ? '0.5' : '1';
    }
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (currentIndex > 0) {
                showPoem(currentIndex - 1);
            }
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (currentIndex < poems.length - 1) {
                showPoem(currentIndex + 1);
            }
        });
    }
    
    // 初始化显示第一首
    showPoem(0);
}

/**
 * 步数滑块
 */
function initStepSlider() {
    const slider = document.getElementById('stepSlider');
    const stepValue = document.getElementById('currentStepValue');
    const stepMeaningText = document.getElementById('stepMeaningText');
    
    if (!slider) return;
    
    const meanings = {
        '0-100': '初出茅庐，人生的起点',
        '101-300': '少年意气，探索世界',
        '301-500': '青年奋斗，追逐梦想',
        '501-700': '中年沉稳，承前启后',
        '701-900': '成熟睿智，收获人生',
        '901-1060': '返璞归真，智慧圆满'
    };
    
    slider.addEventListener('input', function() {
        const value = parseInt(this.value);
        if (stepValue) stepValue.textContent = value;
        
        for (const [range, meaning] of Object.entries(meanings)) {
            const [min, max] = range.split('-').map(Number);
            if (value >= min && value <= max && stepMeaningText) {
                stepMeaningText.textContent = `${value} 步 = ${meaning}`;
                break;
            }
        }
        
        updateGenerativeArt(value);
    });
}

/**
 * 生成艺术初始化
 */
function initGenerativeArt() {
    const canvas = document.getElementById('generativeCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    
    // 初始生成
    generateAbstractArt(ctx, canvas.width, canvas.height, 560, 'sunset', 'abstract');
    
    // 监听风格变化
    const colorStyleSelect = document.getElementById('colorStyleSelect');
    const artStyleSelect = document.getElementById('artStyleSelect');
    
    if (colorStyleSelect && artStyleSelect) {
        [colorStyleSelect, artStyleSelect].forEach(select => {
            select.addEventListener('change', () => {
                const steps = parseInt(document.getElementById('stepSlider')?.value || 560);
                const colorStyle = colorStyleSelect.value;
                const artStyle = artStyleSelect.value;
                generateAbstractArt(ctx, canvas.width, canvas.height, steps, colorStyle, artStyle);
            });
        });
    }
    
    // 重置按钮
    const resetBtn = document.getElementById('resetArtBtn');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            const steps = parseInt(document.getElementById('stepSlider')?.value || 560);
            const colorStyle = colorStyleSelect?.value || 'sunset';
            const artStyle = artStyleSelect?.value || 'abstract';
            generateAbstractArt(ctx, canvas.width, canvas.height, steps, colorStyle, artStyle);
            showToast('作品已重置', 'info');
        });
    }
    
    // 保存按钮
    const saveBtn = document.getElementById('saveArtBtn');
    if (saveBtn) {
        saveBtn.addEventListener('click', () => {
            const link = document.createElement('a');
            link.download = `洛阳桥艺术-${Date.now()}.png`;
            link.href = canvas.toDataURL();
            link.click();
            showToast('作品已保存', 'success');
        });
    }
}

/**
 * 生成抽象艺术
 */
function generateAbstractArt(ctx, width, height, steps, colorStyle, artStyle) {
    ctx.clearRect(0, 0, width, height);
    
    const colorPalettes = {
        sunset: ['#ff6b6b', '#feca57', '#ff9ff3', '#54a0ff'],
        ocean: ['#0abde3', '#48dbfb', '#00d2d3', '#5f27cd'],
        autumn: ['#ff9f43', '#ee5a24', '#c0392b', '#f39c12'],
        night: ['#0c2461', '#1e3799', '#3c6382', '#a55eea'],
        rainbow: ['#ff0000', '#ffa500', '#ffff00', '#00ff00', '#0000ff', '#4b0082', '#ee82ee']
    };
    
    const colors = colorPalettes[colorStyle] || colorPalettes.sunset;
    const baseCount = Math.max(10, Math.min(200, Math.floor(steps / 5)));
    
    ctx.globalAlpha = 0.7;
    
    if (artStyle === 'abstract') {
        // 抽象派 - 随机几何图形
        for (let i = 0; i < baseCount; i++) {
            ctx.beginPath();
            const x = Math.random() * width;
            const y = Math.random() * height;
            const radius = Math.random() * 40 + 10;
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
        }
        
        // 添加线条
        ctx.strokeStyle = colors[0];
        ctx.lineWidth = 2;
        for (let i = 0; i < baseCount / 3; i++) {
            ctx.beginPath();
            ctx.moveTo(Math.random() * width, Math.random() * height);
            ctx.lineTo(Math.random() * width, Math.random() * height);
            ctx.stroke();
        }
    } else if (artStyle === 'impressionist') {
        // 印象派 - 点彩效果
        for (let i = 0; i < baseCount * 8; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height;
            const size = Math.random() * 4 + 1;
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fillStyle = color;
            ctx.fill();
        }
    } else if (artStyle === 'minimalist') {
        // 极简主义 - 简单线条
        ctx.strokeStyle = colors[0];
        ctx.lineWidth = 1.5;
        for (let i = 0; i < baseCount / 4; i++) {
            ctx.beginPath();
            const x1 = Math.random() * width;
            const y1 = 0;
            const x2 = Math.random() * width;
            const y2 = height;
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
        }
    } else if (artStyle === 'expressionist') {
        // 表现主义 - 强烈对比
        for (let i = 0; i < baseCount; i++) {
            const x = Math.random() * width;
            const y = Math.random() * height;
            const size = Math.random() * 60 + 20;
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            ctx.fillStyle = color;
            ctx.fillRect(x - size/2, y - size/2, size, size);
        }
    }
    
    ctx.globalAlpha = 1;
}

/**
 * 更新生成艺术
 */
function updateGenerativeArt(steps) {
    const canvas = document.getElementById('generativeCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const colorStyle = document.getElementById('colorStyleSelect')?.value || 'sunset';
    const artStyle = document.getElementById('artStyleSelect')?.value || 'abstract';
    
    generateAbstractArt(ctx, canvas.width, canvas.height, steps, colorStyle, artStyle);
}

/**
 * 足迹地图
 */
function initFootprintMap() {
    const canvas = document.getElementById('footprintMapCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    
    // 绘制简化地图
    drawWorldMap(ctx, canvas.width, canvas.height);
    
    // 随机添加足迹
    setInterval(() => {
        addRandomFootprint(ctx, canvas.width, canvas.height);
    }, 3000);
}

/**
 * 绘制世界地图简化版
 */
function drawWorldMap(ctx, width, height) {
    ctx.fillStyle = '#e8e0d8';
    
    // 简化大陆块
    const continents = [
        { x: width * 0.6, y: height * 0.2, w: width * 0.25, h: height * 0.4 },
        { x: width * 0.45, y: height * 0.15, w: width * 0.15, h: height * 0.25 },
        { x: width * 0.45, y: height * 0.4, w: width * 0.15, h: height * 0.35 },
        { x: width * 0.15, y: height * 0.15, w: width * 0.25, h: height * 0.35 },
        { x: width * 0.2, y: height * 0.55, w: width * 0.15, h: height * 0.3 },
        { x: width * 0.75, y: height * 0.6, w: width * 0.15, h: height * 0.25 }
    ];
    
    continents.forEach(cont => {
        ctx.beginPath();
        ctx.ellipse(cont.x + cont.w/2, cont.y + cont.h/2, cont.w/2, cont.h/2, 0, 0, Math.PI * 2);
        ctx.fill();
    });
    
    // 中国位置高亮
    ctx.fillStyle = '#b76e4b';
    ctx.beginPath();
    ctx.ellipse(width * 0.7, height * 0.35, 25, 18, 0, 0, Math.PI * 2);
    ctx.fill();
}

/**
 * 添加随机足迹点
 */
function addRandomFootprint(ctx, width, height) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#e74c3c';
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(231, 76, 60, 0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();
}

/**
 * 实时数据流 - 支持动态轮播
 */
async function initLiveDataStream() {
    const streamContainer = document.getElementById('dataStreamContainer');
    const indicators = document.querySelectorAll('.indicator-dot');
    
    if (!streamContainer || indicators.length === 0) return;
    
    // 轮播配置
    const config = {
        totalPages: 3,      // 总页数
        currentPage: 0,     // 当前页
        interval: 5000,     // 自动切换间隔（5 秒）
        autoRotate: true    // 是否自动轮播
    };
    
    // 初始化显示第一屏
    updateCarousel(0);
    
    // 点击指示器切换
    indicators.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            config.currentPage = index;
            updateCarousel(index);
            resetAutoRotate();
        });
    });
    
    // 自动轮播
    let autoRotateTimer;
    function startAutoRotate() {
        if (config.autoRotate) {
            autoRotateTimer = setInterval(() => {
                config.currentPage = (config.currentPage + 1) % config.totalPages;
                updateCarousel(config.currentPage);
            }, config.interval);
        }
    }
    
    function resetAutoRotate() {
        clearInterval(autoRotateTimer);
        startAutoRotate();
    }
    
    startAutoRotate();
    
    // 首次加载天气数据
    await updateWeatherData();
    
    // 定时更新潮位数据（模拟）
    setInterval(() => {
        const tideElements = document.querySelectorAll('.stream-value.highlight');
        tideElements.forEach(item => {
            if (item.textContent.includes('m')) {
                const current = parseFloat(item.textContent);
                if (!isNaN(current)) {
                    const change = (Math.random() - 0.5) * 0.1;
                    item.textContent = (current + change).toFixed(1) + 'm';
                }
            }
        });
    }, 8000);
    
    // 定时更新拍照数量
    setInterval(() => {
        const photoCountElement = document.querySelector('[data-index="3"] .stream-value');
        if (photoCountElement) {
            const current = parseInt(photoCountElement.textContent.replace(/[^0-9]/g, ''));
            if (!isNaN(current)) {
                const increment = Math.floor(Math.random() * 5) + 1;
                photoCountElement.textContent = (current + increment).toLocaleString() + ' 张';
            }
        }
    }, 3000);
    
    // 定时更新天气数据（每 10 分钟）
    setInterval(updateWeatherData, 600000);
    
    // 定时更新游客数量
    setInterval(() => {
        const visitorCountElement = document.querySelector('[data-index="8"] .stream-value.highlight');
        if (visitorCountElement) {
            const current = parseInt(visitorCountElement.textContent.replace(/[^0-9]/g, ''));
            if (!isNaN(current)) {
                const change = Math.floor(Math.random() * 20) - 10;
                visitorCountElement.textContent = (current + change).toLocaleString();
            }
        }
    }, 5000);
}

/**
 * 更新轮播显示
 * @param {number} pageIndex - 页面索引
 */
function updateCarousel(pageIndex) {
    const allItems = document.querySelectorAll('.stream-item');
    const indicators = document.querySelectorAll('.indicator-dot');
    
    // 隐藏所有项
    allItems.forEach(item => {
        item.style.display = 'none';
        item.style.animation = 'none';
    });
    
    // 显示当前页的项
    const startIndex = pageIndex * 4;
    const endIndex = Math.min(startIndex + 4, allItems.length);
    
    for (let i = startIndex; i < endIndex; i++) {
        allItems[i].style.display = 'flex';
        // 添加延迟动画
        setTimeout(() => {
            allItems[i].style.animation = 'fadeInSlide 0.5s ease-out';
        }, (i - startIndex) * 100);
    }
    
    // 更新指示器状态
    indicators.forEach((dot, index) => {
        dot.classList.toggle('active', index === pageIndex);
    });
}

/**
 * 更新天气数据显示
 */
async function updateWeatherData() {
    try {
        console.log('🌤️ 正在获取天气数据...');
        const weather = await WeatherAPI.getRealTimeWeather();
        
        // 更新温度显示
        const tempElement = document.querySelector('.stream-item:nth-child(3) .stream-value');
        if (tempElement) {
            const displayText = WeatherAPI.formatWeatherDisplay(weather);
            tempElement.textContent = displayText;
            
            // 添加天气状态样式
            const statusClass = WeatherAPI.getWeatherStatusClass(weather.text);
            tempElement.parentElement.className = 'stream-info ' + statusClass;
        }
        
        // 更新风速风向显示
        const windElement = document.querySelector('.stream-item:nth-child(2) .stream-value');
        if (windElement) {
            windElement.textContent = WeatherAPI.formatWindDisplay(weather);
        }
        
        console.log('✅ 天气数据已更新:', weather);
        
    } catch (error) {
        console.error('❌ 更新天气数据失败:', error);
    }
}

/**
 * 祝福墙
 */
function initWishingWall() {
    const wishesContainer = document.getElementById('wishesContainer');
    const addWishBtn = document.getElementById('addWishBtn');
    
    if (addWishBtn) {
        addWishBtn.addEventListener('click', () => {
            const wishText = prompt('请输入您的祝福：');
            if (wishText && wishText.trim()) {
                addWishCard(wishesContainer, wishText.trim());
                showToast('祝福已添加', 'success');
            }
        });
    }
    
    // 自动滚动
    if (wishesContainer) {
        setInterval(() => {
            wishesContainer.scrollTop += 1;
            if (wishesContainer.scrollTop >= wishesContainer.scrollHeight - wishesContainer.clientHeight) {
                wishesContainer.scrollTop = 0;
            }
        }, 50);
    }
}

/**
 * 添加祝福卡片
 */
function addWishCard(container, text) {
    if (!container) return;
    
    const card = document.createElement('div');
    card.className = 'wish-card';
    card.innerHTML = `
        <div class="wish-content">${escapeHtml(text)}</div>
        <div class="wish-footer">
            <span class="wish-from">📍 泉州</span>
            <span class="wish-time">刚刚</span>
        </div>
    `;
    container.insertBefore(card, container.firstChild);
}

/**
 * HTML 转义函数
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * 面板3石像模型 Three.js 初始化（占位函数）
 */
function initPanel3StatueModelThreeJS() {
    console.log('初始化石像模型 Three.js...');
    // 实际实现可在后续补充
}

/**
 * 增强版潮汐模拟 - 动态波浪动画
 */
function initEnhancedTideSimulation() {
    const canvas = document.getElementById('tideCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let time = 0;
    let tideHeight = 4.26;
    
    // 设置 Canvas 尺寸
    function resizeCanvas() {
        const container = canvas.parentElement;
        if (container) {
            canvas.width = container.offsetWidth;
            canvas.height = container.offsetHeight;
        }
    }
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // 绘制增强版波浪
    function drawEnhancedWave() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // 创建渐变背景
        const bgGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        bgGradient.addColorStop(0, 'rgba(0, 30, 60, 0.3)');
        bgGradient.addColorStop(0.5, 'rgba(0, 50, 80, 0.2)');
        bgGradient.addColorStop(1, 'rgba(0, 40, 70, 0.3)');
        ctx.fillStyle = bgGradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 绘制多层波浪
        for (let layer = 0; layer < 3; layer++) {
            ctx.beginPath();
            
            const baseHeight = canvas.height - 50 - layer * 15;
            const amplitude = 25 - layer * 5;
            const frequency = 0.02 + layer * 0.005;
            const speed = 0.03 - layer * 0.008;
            
            for (let x = 0; x < canvas.width; x += 3) {
                const y1 = Math.sin(x * frequency + time * speed) * amplitude;
                const y2 = Math.cos(x * frequency * 2 + time * speed * 2) * (amplitude * 0.5);
                const y3 = Math.sin(x * frequency * 0.5 + time * speed * 1.5) * (amplitude * 0.3);
                const y = baseHeight + y1 + y2 + y3;
                
                if (x === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            }
            
            ctx.lineTo(canvas.width, 0);
            ctx.lineTo(0, 0);
            ctx.closePath();
            
            // 创建渐变填充
            const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
            const alpha = 0.6 - layer * 0.15;
            
            if (layer === 0) {
                gradient.addColorStop(0, `rgba(0, 255, 255, ${alpha})`);
                gradient.addColorStop(0.5, `rgba(0, 150, 200, ${alpha * 0.8})`);
                gradient.addColorStop(1, `rgba(0, 100, 150, ${alpha * 0.5})`);
            } else if (layer === 1) {
                gradient.addColorStop(0, `rgba(0, 200, 255, ${alpha})`);
                gradient.addColorStop(0.5, `rgba(0, 120, 180, ${alpha * 0.7})`);
                gradient.addColorStop(1, `rgba(0, 80, 130, ${alpha * 0.4})`);
            } else {
                gradient.addColorStop(0, `rgba(0, 150, 255, ${alpha})`);
                gradient.addColorStop(0.5, `rgba(0, 100, 160, ${alpha * 0.6})`);
                gradient.addColorStop(1, `rgba(0, 60, 110, ${alpha * 0.3})`);
            }
            
            ctx.fillStyle = gradient;
            ctx.fill();
            
            // 绘制波浪线
            ctx.strokeStyle = layer === 0 ? 'rgba(0, 255, 255, 0.8)' : `rgba(0, 200, 255, ${0.6 - layer * 0.15})`;
            ctx.lineWidth = 2 - layer * 0.4;
            ctx.stroke();
        }
        
        // 添加光点效果
        for (let i = 0; i < 30; i++) {
            const x = (Math.sin(time * 0.3 + i * 0.5) * 0.5 + 0.5) * canvas.width;
            const y = canvas.height - 50 + Math.sin(x * 0.03 + time * 0.5 + i) * 20;
            
            ctx.beginPath();
            ctx.arc(x, y, 2 + Math.sin(time * 2 + i) * 1, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(0, 255, 255, ${0.5 + Math.sin(time * 3 + i) * 0.3})`;
            ctx.fill();
        }
        
        // 添加泡沫效果
        for (let i = 0; i < 20; i++) {
            const x = (i / 20) * canvas.width;
            const y = canvas.height - 45 + Math.sin(x * 0.05 + time * 0.8 + i) * 15;
            
            ctx.beginPath();
            ctx.arc(x, y, 3 + Math.random() * 2, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            ctx.fill();
        }
        
        time += 0.015;
        
        // 更新潮位数据
        const tideChange = Math.sin(time * 0.5) * 0.3;
        tideHeight = 4.26 + tideChange;
        
        // 更新 DOM 显示
        const tideHeightEl = document.getElementById('tideHeight');
        const tideStatusEl = document.getElementById('tideStatus');
        const nextHighTideEl = document.getElementById('nextHighTide');
        
        if (tideHeightEl) {
            tideHeightEl.textContent = tideHeight.toFixed(2);
        }
        
        if (tideStatusEl) {
            if (tideChange > 0.1) {
                tideStatusEl.innerHTML = '<i class="fas fa-arrow-up"></i> 涨潮中';
            } else if (tideChange < -0.1) {
                tideStatusEl.innerHTML = '<i class="fas fa-arrow-down"></i> 退潮中';
            } else {
                tideStatusEl.innerHTML = '<i class="fas fa-water"></i> 平潮';
            }
        }
        
        if (nextHighTideEl) {
            const hours = new Date().getHours();
            const nextHigh = (hours + 6) % 24;
            nextHighTideEl.textContent = nextHigh.toString().padStart(2, '0') + ':30';
        }
        
        requestAnimationFrame(drawEnhancedWave);
    }
    
    drawEnhancedWave();
}

/**
 * 卷帘控制 - 拖拽对比古今海岸线
 */
function initSwipeControl() {
    const swipeRange = document.getElementById('swipeRange');
    if (!swipeRange) {
        console.warn('⚠️ 未找到卷帘滑块元素 swipeRange');
        return;
    }
    
    // 防止重复初始化
    if (swipeRange.dataset.initialized === 'true') {
        console.log('ℹ️ 卷帘控制已初始化，跳过');
        return;
    }
    
    const modernLayer = document.getElementById('modernLayer');
    const ancientLayer = document.getElementById('ancientLayer');
    
    if (!modernLayer) {
        console.warn('⚠️ 卷帘控制：未找到现代图层元素 modernLayer');
        return;
    }
    
    console.log('✅ 开始初始化卷帘控制...');
    
    // 检查是否已存在剪裁容器
    let clipContainer = document.querySelector('.swipe-clip-container');
    
    if (!clipContainer) {
        console.log('🔧 创建剪裁容器...');
        // 创建剪裁容器
        clipContainer = document.createElement('div');
        clipContainer.className = 'swipe-clip-container';
        clipContainer.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 50%;
            height: 100%;
            overflow: hidden;
            z-index: 50;
            pointer-events: none;
            transition: width 0.05s linear;
        `;
        
        // 将现代图层移动到剪裁容器中
        modernLayer.parentNode.insertBefore(clipContainer, modernLayer);
        clipContainer.appendChild(modernLayer);
        
        // 设置现代图层样式
        modernLayer.style.width = '100%';
        modernLayer.style.position = 'absolute';
        modernLayer.style.top = '0';
        modernLayer.style.left = '0';
    }
    
    // 标记为已初始化
    swipeRange.dataset.initialized = 'true';
    
    // 监听滑块拖动 - 使用 input 事件
    swipeRange.addEventListener('input', function(e) {
        e.preventDefault();
        e.stopPropagation();
        
        const value = parseInt(this.value);
        console.log('📍 卷帘位置变化:', value + '%');
        
        if (clipContainer) {
            clipContainer.style.width = value + '%';
        }
        
        // 更新滑块背景渐变
        this.style.background = `linear-gradient(to right, 
            rgba(183, 110, 75, 0.8) 0%, 
            rgba(183, 110, 75, 0.8) ${value}%, 
            rgba(46, 125, 94, 0.8) ${value}%, 
            rgba(46, 125, 94, 0.8) 100%
        )`;
        
        // 更新滑块手柄位置提示
        const handleSpan = document.querySelector('.swipe-handle span');
        if (handleSpan) {
            if (value < 30) {
                handleSpan.textContent = '宋代 · 古海岸';
            } else if (value > 70) {
                handleSpan.textContent = '现代 · 新泉州湾';
            } else {
                handleSpan.textContent = '拖拽对比古今';
            }
        }
    });
    
    // 添加拖动开始和结束事件
    swipeRange.addEventListener('mousedown', function() {
        console.log('🖱️ 开始拖动卷帘');
        this.style.cursor = 'grabbing';
    });
    
    swipeRange.addEventListener('mouseup', function() {
        console.log('🖱️ 停止拖动卷帘');
        this.style.cursor = 'grab';
    });
    
    swipeRange.addEventListener('touchstart', function() {
        console.log('👆 开始触摸卷帘');
    });
    
    swipeRange.addEventListener('touchend', function() {
        console.log('👆 停止触摸卷帘');
    });
    
    console.log('✅ 卷帘对比功能已初始化完成');
}

// 导出全局函数
window.initMap = function() { console.log('地图初始化'); };
window.initPanel3 = initPanel3;
window.retryBridgeModel = function() { 
    console.log('重试桥梁模型加载');
    showToast('正在重新加载模型...', 'info');
    initModelViewers();
};

/**
 * ========== 板块二：技术原理动态演示 ==========
 */

// 筏形基础动画控制
let foundationAnimationId = null;
let foundationSpeed = 1;

// 初始化基础动画
function initFoundationAnimation() {
    const canvas = document.getElementById('foundationAnimation');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let time = 0;
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // 绘制地面
        ctx.fillStyle = 'rgba(46, 125, 94, 0.3)';
        ctx.fillRect(0, 200, canvas.width, 80);
        
        // 绘制碎石层
        for (let i = 0; i < canvas.width; i += 20) {
            const offset = Math.sin(time * 0.02 + i * 0.1) * 3;
            ctx.fillStyle = `rgba(183, 110, 75, ${0.4 + Math.sin(time * 0.05 + i) * 0.2})`;
            ctx.beginPath();
            ctx.arc(i + offset, 210, 8 + Math.random() * 4, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // 绘制桥墩压力箭头
        const arrowCount = 5;
        for (let i = 0; i < arrowCount; i++) {
            const x = 100 + i * 80;
            const y = 50 + Math.sin(time * 0.05 + i) * 20;
            
            // 箭头杆
            ctx.strokeStyle = '#ffd700';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x, y + 80 + Math.sin(time * 0.03) * 10);
            ctx.stroke();
            
            // 箭头头部
            ctx.fillStyle = '#ffd700';
            ctx.beginPath();
            ctx.moveTo(x - 8, y + 70 + Math.sin(time * 0.03) * 10);
            ctx.lineTo(x, y + 90 + Math.sin(time * 0.03) * 10);
            ctx.lineTo(x + 8, y + 70 + Math.sin(time * 0.03) * 10);
            ctx.closePath();
            ctx.fill();
        }
        
        // 绘制分散力箭头（水平方向）
        for (let i = 0; i < arrowCount - 1; i++) {
            const x = 140 + i * 80;
            const y = 180;
            
            // 向左的箭头
            ctx.strokeStyle = '#4aa0b5';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x - 30, y);
            ctx.stroke();
            
            ctx.fillStyle = '#4aa0b5';
            ctx.beginPath();
            ctx.moveTo(x - 30, y);
            ctx.lineTo(x - 22, y - 5);
            ctx.lineTo(x - 22, y + 5);
            ctx.closePath();
            ctx.fill();
            
            // 向右的箭头
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x + 30, y);
            ctx.stroke();
            
            ctx.beginPath();
            ctx.moveTo(x + 30, y);
            ctx.lineTo(x + 22, y - 5);
            ctx.lineTo(x + 22, y + 5);
            ctx.closePath();
            ctx.fill();
        }
        
        time += foundationSpeed;
        foundationAnimationId = requestAnimationFrame(animate);
    }
    
    animate();
}

// 切换基础动画
function toggleFoundationAnim() {
    if (foundationAnimationId) {
        cancelAnimationFrame(foundationAnimationId);
        foundationAnimationId = null;
    } else {
        initFoundationAnimation();
    }
}

// 重置基础动画
function resetFoundationAnim() {
    if (foundationAnimationId) {
        cancelAnimationFrame(foundationAnimationId);
    }
    initFoundationAnimation();
}

// 设置基础动画速度
function setFoundationSpeed(speed) {
    foundationSpeed = parseInt(speed);
}

// 潮汐动画控制
let tideAnimationId = null;
let tideTime = 0;

// 初始化潮汐动画
function initTideAnimation() {
    const canvas = document.getElementById('tideAnimation');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // 绘制天空渐变
        const skyGradient = ctx.createLinearGradient(0, 0, 0, 150);
        skyGradient.addColorStop(0, 'rgba(26, 36, 46, 0.8)');
        skyGradient.addColorStop(1, 'rgba(74, 160, 181, 0.3)');
        ctx.fillStyle = skyGradient;
        ctx.fillRect(0, 0, canvas.width, 150);
        
        // 绘制潮水
        const waterLevel = 180 + Math.sin(tideTime * 0.02) * 40;
        const waterGradient = ctx.createLinearGradient(0, waterLevel, 0, canvas.height);
        waterGradient.addColorStop(0, 'rgba(74, 160, 181, 0.6)');
        waterGradient.addColorStop(1, 'rgba(46, 125, 94, 0.8)');
        ctx.fillStyle = waterGradient;
        
        // 绘制波浪曲线
        ctx.beginPath();
        ctx.moveTo(0, waterLevel);
        for (let x = 0; x < canvas.width; x += 20) {
            const waveHeight = Math.sin(tideTime * 0.05 + x * 0.05) * 10;
            ctx.lineTo(x, waterLevel + waveHeight);
        }
        ctx.lineTo(canvas.width, canvas.height);
        ctx.lineTo(0, canvas.height);
        ctx.closePath();
        ctx.fill();
        
        // 绘制石板船
        const shipX = 200 + Math.sin(tideTime * 0.01) * 50;
        const shipY = waterLevel - 30;
        
        ctx.fillStyle = '#a8a8a8';
        ctx.fillRect(shipX - 40, shipY, 80, 15);
        ctx.fillStyle = '#b76e4b';
        ctx.beginPath();
        ctx.moveTo(shipX - 20, shipY);
        ctx.lineTo(shipX, shipY - 40);
        ctx.lineTo(shipX + 20, shipY);
        ctx.closePath();
        ctx.fill();
        
        // 更新潮位显示
        const tideLevelElement = document.getElementById('currentTideLevel');
        if (tideLevelElement) {
            const level = ((waterLevel - 140) / 80 * 8.4 - 4.2).toFixed(1);
            tideLevelElement.textContent = `${level > 0 ? '+' : ''}${level}m`;
        }
        
        tideTime++;
        tideAnimationId = requestAnimationFrame(animate);
    }
    
    animate();
}

// 页面加载完成后初始化动画
setTimeout(() => {
    initFoundationAnimation();
    initTideAnimation();
    console.log('✅ 技术原理动态演示已初始化');
}, 1000);

/**
 * ========== 板块二：结构力学动态分析演示 ==========
 */

let stressAnalysisAnimationId = null;

// 初始化应力分析动画
function initStressAnalysis() {
    const canvas = document.getElementById('stressAnalysisCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let time = 0;
    
    // 桥墩轮廓点
    const pierPoints = [
        {x: 270, y: 80},
        {x: 330, y: 80},
        {x: 320, y: 150},
        {x: 280, y: 150}
    ];
    
    // 热力图颜色映射
    function getStressColor(value, max) {
        const ratio = value / max;
        if (ratio < 0.25) {
            return `rgba(52, 152, 219, ${0.3 + ratio * 0.4})`; // 蓝色
        } else if (ratio < 0.5) {
            return `rgba(46, 204, 113, ${0.4 + ratio * 0.3})`; // 绿色
        } else if (ratio < 0.75) {
            return `rgba(241, 196, 15, ${0.5 + ratio * 0.2})`; // 黄色
        } else {
            return `rgba(231, 76, 60, ${0.6 + ratio * 0.2})`; // 红色
        }
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // 绘制背景网格
        ctx.strokeStyle = 'rgba(183, 110, 75, 0.1)';
        ctx.lineWidth = 1;
        for (let x = 0; x < canvas.width; x += 30) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, canvas.height);
            ctx.stroke();
        }
        for (let y = 0; y < canvas.height; y += 30) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(canvas.width, y);
            ctx.stroke();
        }
        
        // 绘制地基
        ctx.fillStyle = 'rgba(46, 125, 94, 0.3)';
        ctx.fillRect(0, 280, canvas.width, 40);
        
        // 生成并绘制应力热力图
        const gridSize = 15;
        const maxStress = 10;
        
        for (let x = 0; x < canvas.width; x += gridSize) {
            for (let y = 0; y < canvas.height; y += gridSize) {
                // 计算到桥墩中心的距离
                const dx = x - 300;
                const dy = y - 115;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                // 基础应力值
                let stress = 0;
                
                // 桥墩区域应力集中
                if (y >= 80 && y <= 150 && x >= 270 && x <= 330) {
                    stress = 8 + Math.sin(time * 0.02 + x * 0.1) * 1.5;
                } else if (distance < 100) {
                    // 影响区域
                    stress = (100 - distance) / 100 * 6 + Math.sin(time * 0.03) * 0.5;
                } else {
                    stress = Math.max(0, (200 - distance) / 200 * 3);
                }
                
                // 添加随机波动
                stress += Math.random() * 0.3;
                
                // 绘制热力图单元格
                const color = getStressColor(stress, maxStress);
                ctx.fillStyle = color;
                ctx.fillRect(x, y, gridSize, gridSize);
            }
        }
        
        // 绘制桥墩轮廓
        ctx.strokeStyle = '#b76e4b';
        ctx.lineWidth = 3;
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(pierPoints[0].x, pierPoints[0].y);
        ctx.lineTo(pierPoints[1].x, pierPoints[1].y);
        ctx.lineTo(pierPoints[2].x, pierPoints[2].y);
        ctx.lineTo(pierPoints[3].x, pierPoints[3].y);
        ctx.closePath();
        ctx.stroke();
        
        // 绘制桥墩填充
        ctx.fillStyle = 'rgba(183, 110, 75, 0.2)';
        ctx.fill();
        
        // 绘制荷载箭头
        drawLoadArrow(ctx, 300, 20, 300, 70, time);
        
        // 绘制数据标签
        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`最大应力：${(8.5 + Math.sin(time * 0.02) * 0.3).toFixed(1)} MPa`, 300, 30);
        
        time++;
        stressAnalysisAnimationId = requestAnimationFrame(animate);
    }
    
    function drawLoadArrow(ctx, startX, startY, endX, endY, time) {
        const arrowSize = 8;
        const progress = (Math.sin(time * 0.05) * 0.5 + 0.5); // 0-1 之间波动
        const currentX = startX + (endX - startX) * progress;
        const currentY = startY + (endY - startY) * progress;
        
        // 绘制箭头杆
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 3]);
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(currentX, currentY);
        ctx.stroke();
        ctx.setLineDash([]);
        
        // 绘制箭头头部
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.moveTo(currentX, currentY + 5);
        ctx.lineTo(currentX + arrowSize, currentY - arrowSize);
        ctx.lineTo(currentX - arrowSize, currentY - arrowSize);
        ctx.closePath();
        ctx.fill();
    }
    
    animate();
    
    // 更新实时数据
    setInterval(() => {
        updateMonitorData();
    }, 2000);
}

// 页面加载完成后初始化动画
setTimeout(() => {
    initFoundationAnimation();
    initTideAnimation();
    console.log('✅ 技术原理动态演示已初始化');
}, 1000);

/**
 * ========== 板块二：结构力学动态分析演示 ==========
 */

// 初始化监控条动画
function initMonitorBars() {
    const monitorFills = document.querySelectorAll('.monitor-fill');
    monitorFills.forEach(fill => {
        const parentWidth = fill.parentElement.offsetWidth;
        const currentWidth = fill.offsetWidth;
        const percentage = (currentWidth / parentWidth) * 100;
        
        // 添加微小波动
        setInterval(() => {
            const fluctuation = (Math.random() - 0.5) * 4; // ±2%
            const newPercentage = Math.max(5, Math.min(100, percentage + fluctuation));
            fill.style.width = `${newPercentage}%`;
        }, 3000 + Math.random() * 2000);
    });
}

// 更新监控数据
function updateMonitorData() {
    // 垂直位移
    const verticalDisp = (0.1 + Math.random() * 0.05).toFixed(2);
    const vDispElement = document.getElementById('verticalDisp');
    if (vDispElement) {
        vDispElement.textContent = `${verticalDisp} mm`;
    }
    
    // 水平位移
    const horizontalDisp = (0.06 + Math.random() * 0.04).toFixed(2);
    const hDispElement = document.getElementById('horizontalDisp');
    if (hDispElement) {
        hDispElement.textContent = `${horizontalDisp} mm`;
    }
    
    // 应力集中
    const stress = Math.floor(58 + Math.random() * 8);
    const stressElement = document.getElementById('stressConcentration');
    if (stressElement) {
        stressElement.textContent = `${stress}%`;
    }
}

// 页面加载完成后初始化监控
setTimeout(() => {
    initMonitorBars();
    setInterval(updateMonitorData, 2000);
    console.log('✅ 结构力学动态分析已初始化');
}, 1500);

// 互动探索功能
function showMaterialDetail() {
    const modal = document.getElementById('detailModal');
    const modalBody = document.getElementById('modalBody');
    
    if (modal && modalBody) {
        modalBody.innerHTML = `
            <div style="text-align: center; margin-bottom: 30px;">
                <i class="fas fa-flask" style="font-size: 48px; color: #b76e4b; margin-bottom: 20px;"></i>
                <h2 style="color: #e0d5c0; font-size: 28px; margin-bottom: 10px;">古代砂浆配方实验室</h2>
                <p style="color: #a0b0c0; font-size: 16px;">洛阳桥使用的特殊胶凝材料</p>
            </div>
            
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 30px;">
                <div style="background: rgba(183, 110, 75, 0.1); padding: 20px; border-radius: 12px; text-align: center;">
                    <div style="font-size: 32px; color: #ffd700; font-weight: bold; margin-bottom: 10px;">65%</div>
                    <div style="color: #e0d5c0;">石灰</div>
                    <div style="color: #a0b0c0; font-size: 13px; margin-top: 5px;">主要胶凝成分</div>
                </div>
                <div style="background: rgba(74, 160, 181, 0.1); padding: 20px; border-radius: 12px; text-align: center;">
                    <div style="font-size: 32px; color: #4aa0b5; font-weight: bold; margin-bottom: 10px;">25%</div>
                    <div style="color: #e0d5c0;">糯米浆</div>
                    <div style="color: #a0b0c0; font-size: 13px; margin-top: 5px;">有机粘合剂</div>
                </div>
                <div style="background: rgba(46, 125, 94, 0.1); padding: 20px; border-radius: 12px; text-align: center;">
                    <div style="font-size: 32px; color: #2e7d5e; font-weight: bold; margin-bottom: 10px;">10%</div>
                    <div style="color: #e0d5c0;">细沙</div>
                    <div style="color: #a0b0c0; font-size: 13px; margin-top: 5px;">骨料填充</div>
                </div>
            </div>
            
            <div style="background: rgba(255, 255, 255, 0.05); padding: 25px; border-radius: 15px;">
                <h3 style="color: #e0d5c0; margin-bottom: 15px;"><i class="fas fa-vial"></i> 材料特性</h3>
                <ul style="color: #a0b0c0; line-height: 2; list-style: none; padding: 0;">
                    <li style="margin-bottom: 10px;"><i class="fas fa-check-circle" style="color: #2e7d5e; margin-right: 10px;"></i>高强度：抗压强度达到 5-8 MPa</li>
                    <li style="margin-bottom: 10px;"><i class="fas fa-check-circle" style="color: #2e7d5e; margin-right: 10px;"></i>耐水性：长期浸泡不分解</li>
                    <li style="margin-bottom: 10px;"><i class="fas fa-check-circle" style="color: #2e7d5e; margin-right: 10px;"></i>自修复：微小裂缝可自动愈合</li>
                    <li style="margin-bottom: 10px;"><i class="fas fa-check-circle" style="color: #2e7d5e; margin-right: 10px;"></i>环保性：纯天然材料制成</li>
                </ul>
            </div>
        `;
        modal.classList.add('active');
    }
}

function showStructureDetail() {
    const modal = document.getElementById('detailModal');
    const modalBody = document.getElementById('modalBody');
    
    if (modal && modalBody) {
        modalBody.innerHTML = `
            <div style="text-align: center; margin-bottom: 30px;">
                <i class="fas fa-balance-scale" style="font-size: 48px; color: #4aa0b5; margin-bottom: 20px;"></i>
                <h2 style="color: #e0d5c0; font-size: 28px; margin-bottom: 10px;">结构力学分析系统</h2>
                <p style="color: #a0b0c0; font-size: 16px;">船形桥墩的受力分布模拟</p>
            </div>
            
            <div style="background: rgba(74, 160, 181, 0.1); padding: 30px; border-radius: 15px; margin-bottom: 30px;">
                <h3 style="color: #e0d5c0; margin-bottom: 20px;"><i class="fas fa-chart-bar"></i> 受力对比数据</h3>
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px;">
                    <div>
                        <div style="color: #a0b0c0; margin-bottom: 10px;">传统方形桥墩</div>
                        <div style="height: 150px; background: rgba(0,0,0,0.3); border-radius: 10px; position: relative;">
                            <svg viewBox="0 0 200 150" style="width: 100%; height: 100%;">
                                <rect x="50" y="20" width="100" height="130" fill="rgba(183, 110, 75, 0.3)" stroke="#b76e4b" stroke-width="2"/>
                                <circle cx="100" cy="50" r="15" fill="#e74c3c" opacity="0.6"/>
                                <circle cx="80" cy="80" r="12" fill="#e74c3c" opacity="0.5"/>
                                <circle cx="120" cy="80" r="12" fill="#e74c3c" opacity="0.5"/>
                                <circle cx="100" cy="110" r="10" fill="#e74c3c" opacity="0.4"/>
                            </svg>
                        </div>
                        <div style="color: #e74c3c; margin-top: 10px; text-align: center;">应力集中明显</div>
                    </div>
                    <div>
                        <div style="color: #a0b0c0; margin-bottom: 10px;">船形桥墩（洛阳桥）</div>
                        <div style="height: 150px; background: rgba(0,0,0,0.3); border-radius: 10px; position: relative;">
                            <svg viewBox="0 0 200 150" style="width: 100%; height: 100%;">
                                <ellipse cx="100" cy="140" rx="60" ry="10" fill="rgba(46, 125, 94, 0.3)"/>
                                <path d="M 70 20 L 130 20 L 150 140 L 50 140 Z" fill="rgba(74, 160, 181, 0.3)" stroke="#4aa0b5" stroke-width="2"/>
                                <circle cx="90" cy="60" r="8" fill="#2e7d5e" opacity="0.4"/>
                                <circle cx="110" cy="70" r="8" fill="#2e7d5e" opacity="0.4"/>
                                <circle cx="100" cy="90" r="8" fill="#2e7d5e" opacity="0.4"/>
                            </svg>
                        </div>
                        <div style="color: #2e7d5e; margin-top: 10px; text-align: center;">应力分布均匀</div>
                    </div>
                </div>
            </div>
            
            <div style="background: rgba(255, 255, 255, 0.05); padding: 25px; border-radius: 15px;">
                <h3 style="color: #e0d5c0; margin-bottom: 15px;"><i class="fas fa-lightbulb"></i> 船形设计优势</h3>
                <div style="color: #a0b0c0; line-height: 1.8;">
                    <p style="margin-bottom: 10px;"><strong style="color: #ffd700;">分水尖设计：</strong>桥墩两端呈尖形，如船头破水，有效减少水流阻力</p>
                    <p style="margin-bottom: 10px;"><strong style="color: #ffd700;">减阻效果：</strong>相比方形桥墩，水流阻力降低约 60%</p>
                    <p style="margin-bottom: 10px;"><strong style="color: #ffd700;">防冲刷：</strong>减少桥墩周围的涡流产生，保护基础不被冲刷</p>
                    <p><strong style="color: #ffd700;">抗震性能：</strong>柔性结构设计，提高地震荷载下的稳定性</p>
                </div>
            </div>
        `;
        modal.classList.add('active');
    }
}

function showTimelineDetail() {
    const modal = document.getElementById('detailModal');
    const modalBody = document.getElementById('modalBody');
    
    if (modal && modalBody) {
        modalBody.innerHTML = `
            <div style="text-align: center; margin-bottom: 30px;">
                <i class="fas fa-hourglass-half" style="font-size: 48px; color: #ffd700; margin-bottom: 20px;"></i>
                <h2 style="color: #e0d5c0; font-size: 28px; margin-bottom: 10px;">洛阳桥千年历程</h2>
                <p style="color: #a0b0c0; font-size: 16px;">近 1000 年的历史变迁</p>
            </div>
            
            <div style="position: relative; padding: 20px 0;">
                <div style="position: absolute; left: 50%; top: 0; bottom: 0; width: 3px; background: linear-gradient(180deg, #b76e4b, #ffd700, #2e7d5e); transform: translateX(-50%);"></div>
                
                <div style="margin-bottom: 30px; position: relative;">
                    <div style="position: absolute; right: calc(50% + 20px); background: rgba(183, 110, 75, 0.2); padding: 15px 20px; border-radius: 10px; border: 1px solid #b76e4b; max-width: 400px;">
                        <div style="color: #ffd700; font-weight: bold; margin-bottom: 5px;">1053 年</div>
                        <div style="color: #e0d5c0;">开始建桥</div>
                        <div style="color: #a0b0c0; font-size: 13px;">蔡襄主持建造工程</div>
                    </div>
                    <div style="position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 15px; height: 15px; background: #b76e4b; border-radius: 50%; box-shadow: 0 0 10px rgba(183, 110, 75, 0.6);"></div>
                </div>
                
                <div style="margin-bottom: 30px; position: relative;">
                    <div style="position: absolute; left: calc(50% + 20px); background: rgba(74, 160, 181, 0.2); padding: 15px 20px; border-radius: 10px; border: 1px solid #4aa0b5; max-width: 400px;">
                        <div style="color: #4aa0b5; font-weight: bold; margin-bottom: 5px;">1500s</div>
                        <div style="color: #e0d5c0;">多次修缮</div>
                        <div style="color: #a0b0c0; font-size: 13px;">明代大规模维修加固</div>
                    </div>
                    <div style="position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 15px; height: 15px; background: #4aa0b5; border-radius: 50%; box-shadow: 0 0 10px rgba(74, 160, 181, 0.6);"></div>
                </div>
                
                <div style="margin-bottom: 30px; position: relative;">
                    <div style="position: absolute; right: calc(50% + 20px); background: rgba(46, 125, 94, 0.2); padding: 15px 20px; border-radius: 10px; border: 1px solid #2e7d5e; max-width: 400px;">
                        <div style="color: #2e7d5e; font-weight: bold; margin-bottom: 5px;">1960s</div>
                        <div style="color: #e0d5c0;">文物保护</div>
                        <div style="color: #a0b0c0; font-size: 13px;">列为省级文物保护单位</div>
                    </div>
                    <div style="position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 15px; height: 15px; background: #2e7d5e; border-radius: 50%; box-shadow: 0 0 10px rgba(46, 125, 94, 0.6);"></div>
                </div>
                
                <div style="position: relative;">
                    <div style="position: absolute; left: calc(50% + 20px); background: rgba(255, 215, 0, 0.2); padding: 15px 20px; border-radius: 10px; border: 1px solid #ffd700; max-width: 400px;">
                        <div style="color: #ffd700; font-weight: bold; margin-bottom: 5px;">现代</div>
                        <div style="color: #e0d5c0;">数字保护</div>
                        <div style="color: #a0b0c0; font-size: 13px;">3D 数字化建档监测</div>
                    </div>
                    <div style="position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 15px; height: 15px; background: #ffd700; border-radius: 50%; box-shadow: 0 0 15px rgba(255, 215, 0, 0.8);"></div>
                </div>
            </div>
        `;
        modal.classList.add('active');
    }
}

function showComparisonDetail() {
    const modal = document.getElementById('detailModal');
    const modalBody = document.getElementById('modalBody');
    
    if (modal && modalBody) {
        modalBody.innerHTML = `
            <div style="text-align: center; margin-bottom: 30px;">
                <i class="fas fa-chart-bar" style="font-size: 48px; color: #2e7d5e; margin-bottom: 20px;"></i>
                <h2 style="color: #e0d5c0; font-size: 28px; margin-bottom: 10px;">古今技术参数对比</h2>
                <p style="color: #a0b0c0; font-size: 16px;">宋代工艺 vs 现代标准</p>
            </div>
            
            <div style="background: rgba(255, 255, 255, 0.05); padding: 25px; border-radius: 15px; margin-bottom: 25px;">
                <h3 style="color: #e0d5c0; margin-bottom: 20px;"><i class="fas fa-table"></i> 详细对比数据</h3>
                <table style="width: 100%; border-collapse: collapse; color: #a0b0c0;">
                    <thead>
                        <tr style="border-bottom: 2px solid #b76e4b;">
                            <th style="padding: 12px; text-align: left; color: #e0d5c0;">参数</th>
                            <th style="padding: 12px; text-align: center; color: #b76e4b;">洛阳桥（宋代）</th>
                            <th style="padding: 12px; text-align: center; color: #4aa0b5;">现代标准</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.1);">
                            <td style="padding: 12px;">抗压强度</td>
                            <td style="text-align: center; color: #b76e4b;">5-8 MPa</td>
                            <td style="text-align: center; color: #4aa0b5;">30-50 MPa</td>
                        </tr>
                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.1);">
                            <td style="padding: 12px;">使用寿命</td>
                            <td style="text-align: center; color: #b76e4b;">~1000 年</td>
                            <td style="text-align: center; color: #4aa0b5;">100-200 年</td>
                        </tr>
                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.1);">
                            <td style="padding: 12px;">施工周期</td>
                            <td style="text-align: center; color: #b76e4b;">6 年</td>
                            <td style="text-align: center; color: #4aa0b5;">1-2 年</td>
                        </tr>
                        <tr style="border-bottom: 1px solid rgba(255,255,255,0.1);">
                            <td style="padding: 12px;">工匠数量</td>
                            <td style="text-align: center; color: #b76e4b;">2000+ 人</td>
                            <td style="text-align: center; color: #4aa0b5;">50-100 人</td>
                        </tr>
                        <tr>
                            <td style="padding: 12px;">维护成本</td>
                            <td style="text-align: center; color: #b76e4b;">低（自修复）</td>
                            <td style="text-align: center; color: #4aa0b5;">中等</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            
            <div style="background: rgba(46, 125, 94, 0.1); padding: 25px; border-radius: 15px;">
                <h3 style="color: #e0d5c0; margin-bottom: 15px;"><i class="fas fa-medal"></i> 洛阳桥的历史地位</h3>
                <ul style="color: #a0b0c0; line-height: 2; list-style: none; padding: 0;">
                    <li style="margin-bottom: 10px;"><i class="fas fa-star" style="color: #ffd700; margin-right: 10px;"></i>中国现存最早的跨海梁式石桥</li>
                    <li style="margin-bottom: 10px;"><i class="fas fa-star" style="color: #ffd700; margin-right: 10px;"></i>世界桥梁史上筏形基础的首创</li>
                    <li style="margin-bottom: 10px;"><i class="fas fa-star" style="color: #ffd700; margin-right: 10px;"></i>全球唯一生物工程应用于古桥案例</li>
                    <li style="margin-bottom: 10px;"><i class="fas fa-star" style="color: #ffd700; margin-right: 10px;"></i>与卢沟桥、广济桥并称中国三大古桥</li>
                </ul>
            </div>
        `;
        modal.classList.add('active');
    }
}

// 关闭详情弹窗
function closeDetailModal() {
    const modal = document.getElementById('detailModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

// 点击弹窗背景关闭
document.addEventListener('click', function(e) {
    const modal = document.getElementById('detailModal');
    if (modal && e.target === modal) {
        modal.classList.remove('active');
    }
});

// 页面加载完成后初始化动画
setTimeout(() => {
    initFoundationAnimation();
    initTideAnimation();
    console.log('✅ 技术原理动态演示已初始化');
}, 1000);


/**
 * 桥梁健康监测数据初始化
 */
let bridgeHealthChart = null;
let settlementInterval = null;
let stressInterval = null;
let waterLevelInterval = null;

function initBridgeHealthMonitoring() {
    // 初始化实时数据曲线图
    initBridgeHealthChart();
    
    // 启动模拟数据更新
    startSimulatedDataUpdate();
}

/**
 * 初始化桥梁健康图表
 */
function initBridgeHealthChart() {
    const canvas = document.getElementById('bridgeHealthChart');
    if (!canvas || typeof echarts === 'undefined') return;
    
    bridgeHealthChart = echarts.init(canvas);
    
    // 生成初始数据
    const dataLength = 50;
    const timeData = [];
    const settlementData = [];
    const stressData = [];
    
    for (let i = 0; i < dataLength; i++) {
        timeData.push(new Date(Date.now() - (dataLength - i) * 60000).toLocaleTimeString('zh-CN', {hour: '2-digit', minute:'2-digit'}));
        settlementData.push(-2.3 + Math.random() * 0.5 - 0.25);
        stressData.push(0.8 + Math.random() * 0.3 - 0.15);
    }
    
    bridgeHealthChart.setOption({
        tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(25, 35, 45, 0.9)',
            borderColor: '#b76e4b',
            textStyle: { color: '#e0d5c0' }
        },
        legend: {
            data: ['沉降量', '应力变化'],
            textStyle: { color: '#a0b0c0' },
            top: 5
        },
        grid: {
            left: '3%',
            right: '4%',
            bottom: '3%',
            top: '15%',
            containLabel: true
        },
        xAxis: {
            type: 'category',
            boundaryGap: false,
            data: timeData,
            axisLine: { lineStyle: { color: 'rgba(183, 110, 75, 0.3)' } },
            axisLabel: { color: '#a0b0c0', fontSize: 10 }
        },
        yAxis: [
            {
                type: 'value',
                name: '沉降量(mm)',
                position: 'left',
                axisLine: { lineStyle: { color: 'rgba(183, 110, 75, 0.3)' } },
                axisLabel: { color: '#a0b0c0', fontSize: 10 },
                splitLine: { lineStyle: { color: 'rgba(183, 110, 75, 0.1)' } }
            },
            {
                type: 'value',
                name: '应力(MPa)',
                position: 'right',
                axisLine: { lineStyle: { color: 'rgba(46, 125, 94, 0.3)' } },
                axisLabel: { color: '#a0b0c0', fontSize: 10 },
                splitLine: { show: false }
            }
        ],
        series: [
            {
                name: '沉降量',
                type: 'line',
                smooth: true,
                data: settlementData,
                lineStyle: { color: '#b76e4b', width: 2 },
                areaStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: 'rgba(183, 110, 75, 0.3)' },
                        { offset: 1, color: 'rgba(183, 110, 75, 0.05)' }
                    ])
                },
                symbol: 'none'
            },
            {
                name: '应力变化',
                type: 'line',
                yAxisIndex: 1,
                smooth: true,
                data: stressData,
                lineStyle: { color: '#2e7d5e', width: 2 },
                areaStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: 'rgba(46, 125, 94, 0.3)' },
                        { offset: 1, color: 'rgba(46, 125, 94, 0.05)' }
                    ])
                },
                symbol: 'none'
            }
        ]
    });
}

/**
 * 启动模拟数据更新
 */
function startSimulatedDataUpdate() {
    // 清除之前的定时器
    if (settlementInterval) clearInterval(settlementInterval);
    if (stressInterval) clearInterval(stressInterval);
    if (waterLevelInterval) clearInterval(waterLevelInterval);
    
    // 更新沉降量
    settlementInterval = setInterval(() => {
        const value = (-2.3 + Math.random() * 0.6 - 0.3).toFixed(1);
        const el = document.getElementById('settlementValue');
        if (el) el.innerHTML = `${value}<small>mm</small>`;
    }, 3000);
    
    // 更新应力变化
    stressInterval = setInterval(() => {
        const value = (0.8 + Math.random() * 0.4 - 0.2).toFixed(1);
        const el = document.getElementById('stressValue');
        if (el) el.innerHTML = `+${value}<small>MPa</small>`;
    }, 4000);
    
    // 更新水位高度
    waterLevelInterval = setInterval(() => {
        const value = (3.2 + Math.random() * 0.8 - 0.4).toFixed(1);
        const el = document.getElementById('waterLevel');
        if (el) el.innerHTML = `+${value}<small>m</small>`;
    }, 5000);
    
    // 更新图表数据
    setInterval(() => {
        if (!bridgeHealthChart) return;
        
        const option = bridgeHealthChart.getOption();
        const timeData = option.xAxis[0].data;
        const settlementData = option.series[0].data;
        const stressData = option.series[1].data;
        
        // 移除最旧的数据
        timeData.shift();
        settlementData.shift();
        stressData.shift();
        
        // 添加新数据
        timeData.push(new Date().toLocaleTimeString('zh-CN', {hour: '2-digit', minute:'2-digit', second:'2-digit'}));
        settlementData.push(-2.3 + Math.random() * 0.6 - 0.3);
        stressData.push(0.8 + Math.random() * 0.4 - 0.2);
        
        bridgeHealthChart.setOption({
            xAxis: { data: timeData },
            series: [
                { data: settlementData },
                { data: stressData }
            ]
        });
    }, 2000);
}

/**
 * 风化演变时间轴动画 - 真实石块可视化版本
 */
let weatheringCanvas = null;
let weatheringCtx = null;
let weatheringAnimationId = null;
let isWeatheringPlaying = false;
let currentYear = 1059;
const targetYear = 2024;

// 石块粒子系统
let stoneParticles = [];
let crackLines = [];
let mossPatches = [];

function initWeatheringTimelineAnimation() {
    weatheringCanvas = document.getElementById('weatheringCanvas');
    if (!weatheringCanvas) {
        console.warn('⚠️ weatheringCanvas 元素不存在');
        return;
    }
    
    console.log('🎬 初始化风化演变动画（石块可视化版）...');
    
    weatheringCtx = weatheringCanvas.getContext('2d');
    
    // 设置画布尺寸
    setTimeout(() => {
        weatheringCanvas.width = weatheringCanvas.clientWidth || 700;
        weatheringCanvas.height = weatheringCanvas.clientHeight || 250;
        
        console.log(`📐 Canvas尺寸: ${weatheringCanvas.width}x${weatheringCanvas.height}`);
        
        // 初始化石块粒子
        initStoneParticles();
        
        // 绘制初始状态
        drawWeatheringState(0);
    }, 100);
    
    // 播放按钮控制
    const playBtn = document.getElementById('playWeatheringBtn');
    if (playBtn) {
        playBtn.addEventListener('click', toggleWeatheringAnimation);
        console.log('✅ 播放按钮事件已绑定');
        
        // 3秒后自动播放
        setTimeout(() => {
            if (!isWeatheringPlaying) {
                console.log('🎬 自动开始播放风化演变动画...');
                toggleWeatheringAnimation();
            }
        }, 3000);
    } else {
        console.warn('⚠️ playWeatheringBtn 元素不存在');
    }
}

/**
 * 初始化石块粒子系统
 */
function initStoneParticles() {
    stoneParticles = [];
    crackLines = [];
    mossPatches = [];
    
    const centerX = weatheringCanvas.width / 2;
    const centerY = weatheringCanvas.height / 2;
    const stoneWidth = 280;
    const stoneHeight = 160;
    
    // 创建石块表面粒子网格
    const gridSize = 8;
    for (let x = -stoneWidth/2; x <= stoneWidth/2; x += gridSize) {
        for (let y = -stoneHeight/2; y <= stoneHeight/2; y += gridSize) {
            // 只创建在石块轮廓内的粒子
            if (isPointInStone(x, y, stoneWidth, stoneHeight)) {
                stoneParticles.push({
                    x: centerX + x,
                    y: centerY + y,
                    originalX: centerX + x,
                    originalY: centerY + y,
                    size: 2 + Math.random() * 2,
                    color: getStoneColor(0),
                    opacity: 1,
                    weathered: false,
                    erosionOffset: { x: 0, y: 0 }
                });
            }
        }
    }
}

/**
 * 判断点是否在石块轮廓内（圆角矩形）
 */
function isPointInStone(x, y, width, height) {
    const radius = 15;
    const left = -width/2 + radius;
    const right = width/2 - radius;
    const top = -height/2 + radius;
    const bottom = height/2 - radius;
    
    // 中心矩形区域
    if (x >= left && x <= right && y >= top && y <= bottom) {
        return true;
    }
    
    // 四个圆角区域
    const corners = [
        { cx: left, cy: top },
        { cx: right, cy: top },
        { cx: left, cy: bottom },
        { cx: right, cy: bottom }
    ];
    
    for (let corner of corners) {
        const dx = x - corner.cx;
        const dy = y - corner.cy;
        if (dx * dx + dy * dy <= radius * radius) {
            return true;
        }
    }
    
    return false;
}

/**
 * 获取石块颜色（根据风化程度）
 */
function getStoneColor(weatheringLevel) {
    if (weatheringLevel < 0.3) {
        // 新建 - 青灰色花岗岩
        return `rgb(${180 + Math.random() * 20}, ${170 + Math.random() * 15}, ${155 + Math.random() * 10})`;
    } else if (weatheringLevel < 0.6) {
        // 轻微到中度风化 - 灰褐色
        return `rgb(${160 + Math.random() * 20}, ${145 + Math.random() * 15}, ${125 + Math.random() * 10})`;
    } else {
        // 严重风化 - 深褐色带苔藓
        return `rgb(${130 + Math.random() * 20}, ${115 + Math.random() * 15}, ${95 + Math.random() * 10})`;
    }
}

/**
 * 切换风化动画播放状态
 */
function toggleWeatheringAnimation() {
    isWeatheringPlaying = !isWeatheringPlaying;
    const playBtn = document.getElementById('playWeatheringBtn');
    
    if (isWeatheringPlaying) {
        playBtn.innerHTML = '<i class="fas fa-pause"></i> 暂停';
        playBtn.classList.remove('pulse-button');
        console.log('▶️ 开始播放风化演变动画...');
        
        // 重置粒子系统
        initStoneParticles();
        animateWeathering();
    } else {
        playBtn.innerHTML = '<i class="fas fa-play"></i> 点击播放';
        playBtn.classList.add('pulse-button');
        if (weatheringAnimationId) {
            cancelAnimationFrame(weatheringAnimationId);
        }
        console.log('⏸️ 暂停风化演变动画');
    }
}

/**
 * 风化动画循环
 */
function animateWeathering() {
    if (!isWeatheringPlaying) return;
    
    // 计算进度
    const progress = (currentYear - 1059) / (targetYear - 1059);
    
    // 更新粒子状态
    updateStoneParticles(progress);
    
    // 绘制当前状态
    drawWeatheringState(progress);
    
    // 更新年份显示
    const yearDisplay = document.getElementById('currentYear');
    if (yearDisplay) {
        yearDisplay.textContent = Math.floor(currentYear);
    }
    
    // 增加年份
    currentYear += 1.5;
    
    if (currentYear <= targetYear) {
        weatheringAnimationId = requestAnimationFrame(animateWeathering);
    } else {
        // 动画结束，重置
        setTimeout(() => {
            currentYear = 1059;
            isWeatheringPlaying = false;
            const playBtn = document.getElementById('playWeatheringBtn');
            if (playBtn) {
                playBtn.innerHTML = '<i class="fas fa-play"></i> 点击播放';
                playBtn.classList.add('pulse-button');
            }
            initStoneParticles();
            drawWeatheringState(0);
            console.log('🔄 风化演变动画已重置');
        }, 2000);
    }
}

/**
 * 更新石块粒子状态
 */
function updateStoneParticles(progress) {
    const centerX = weatheringCanvas.width / 2;
    const centerY = weatheringCanvas.height / 2;
    
    stoneParticles.forEach(particle => {
        // 计算距离中心的距离（边缘更容易风化）
        const distFromCenter = Math.sqrt(
            Math.pow(particle.originalX - centerX, 2) + 
            Math.pow(particle.originalY - centerY, 2)
        );
        const maxDist = Math.sqrt(Math.pow(140, 2) + Math.pow(80, 2));
        const edgeFactor = distFromCenter / maxDist;
        
        // 风化阈值（边缘优先）
        const weatheringThreshold = 0.3 - edgeFactor * 0.2;
        
        if (progress > weatheringThreshold && !particle.weathered) {
            particle.weathered = true;
            
            // 侵蚀偏移（向外扩散）
            const angle = Math.atan2(particle.originalY - centerY, particle.originalX - centerX);
            const erosionAmount = (progress - weatheringThreshold) * 8 * edgeFactor;
            
            particle.erosionOffset.x = Math.cos(angle) * erosionAmount;
            particle.erosionOffset.y = Math.sin(angle) * erosionAmount;
            
            // 透明度降低
            particle.opacity = Math.max(0.3, 1 - (progress - weatheringThreshold) * 0.5);
            
            // 颜色变化
            particle.color = getStoneColor(progress);
        }
        
        // 更新位置
        particle.x = particle.originalX + particle.erosionOffset.x;
        particle.y = particle.originalY + particle.erosionOffset.y;
    });
    
    // 生成裂纹（随机）
    if (progress > 0.2 && Math.random() < 0.1) {
        generateCrack(progress);
    }
    
    // 生成苔藓（后期）
    if (progress > 0.6 && Math.random() < 0.05) {
        generateMossPatch();
    }
}

/**
 * 生成裂纹
 */
function generateCrack(progress) {
    const centerX = weatheringCanvas.width / 2;
    const centerY = weatheringCanvas.height / 2;
    
    const startX = centerX + (Math.random() - 0.5) * 200;
    const startY = centerY + (Math.random() - 0.5) * 120;
    
    const crack = {
        points: [{ x: startX, y: startY }],
        width: 1 + progress * 2,
        opacity: 0.3 + progress * 0.5
    };
    
    // 生成分支
    let currentX = startX;
    let currentY = startY;
    const branches = 3 + Math.floor(Math.random() * 5);
    
    for (let i = 0; i < branches; i++) {
        const angle = Math.random() * Math.PI * 2;
        const length = 10 + Math.random() * 30;
        currentX += Math.cos(angle) * length;
        currentY += Math.sin(angle) * length;
        crack.points.push({ x: currentX, y: currentY });
    }
    
    crackLines.push(crack);
}

/**
 * 生成苔藓斑块
 */
function generateMossPatch() {
    const centerX = weatheringCanvas.width / 2;
    const centerY = weatheringCanvas.height / 2;
    
    mossPatches.push({
        x: centerX + (Math.random() - 0.5) * 240,
        y: centerY + (Math.random() - 0.5) * 140,
        radius: 5 + Math.random() * 15,
        color: `rgba(${40 + Math.random() * 30}, ${100 + Math.random() * 40}, ${30 + Math.random() * 20}, ${0.4 + Math.random() * 0.3})`
    });
}

/**
 * 绘制风化状态
 */
function drawWeatheringState(progress) {
    if (!weatheringCtx) return;
    
    const width = weatheringCanvas.width;
    const height = weatheringCanvas.height;
    
    // 清空画布
    weatheringCtx.clearRect(0, 0, width, height);
    
    // 绘制背景渐变
    const bgGradient = weatheringCtx.createRadialGradient(
        width/2, height/2, 50,
        width/2, height/2, 300
    );
    bgGradient.addColorStop(0, 'rgba(248, 243, 236, 0.3)');
    bgGradient.addColorStop(1, 'rgba(239, 229, 217, 0.1)');
    weatheringCtx.fillStyle = bgGradient;
    weatheringCtx.fillRect(0, 0, width, height);
    
    // 绘制石块粒子
    drawStoneParticles();
    
    // 绘制裂纹
    drawCracks();
    
    // 绘制苔藓
    drawMossPatches();
    
    // 绘制石块边框（高亮）
    drawStoneBorder(progress);
    
    // 绘制风化阶段标签
    drawWeatheringLabels(progress);
    
    // 绘制进度条
    drawProgressBar(progress);
}

/**
 * 绘制石块粒子
 */
function drawStoneParticles() {
    stoneParticles.forEach(particle => {
        weatheringCtx.beginPath();
        weatheringCtx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        weatheringCtx.fillStyle = particle.color;
        weatheringCtx.globalAlpha = particle.opacity;
        weatheringCtx.fill();
    });
    weatheringCtx.globalAlpha = 1;
}

/**
 * 绘制裂纹
 */
function drawCracks() {
    crackLines.forEach(crack => {
        if (crack.points.length < 2) return;
        
        weatheringCtx.beginPath();
        weatheringCtx.moveTo(crack.points[0].x, crack.points[0].y);
        
        for (let i = 1; i < crack.points.length; i++) {
            weatheringCtx.lineTo(crack.points[i].x, crack.points[i].y);
        }
        
        weatheringCtx.strokeStyle = `rgba(60, 45, 30, ${crack.opacity})`;
        weatheringCtx.lineWidth = crack.width;
        weatheringCtx.lineCap = 'round';
        weatheringCtx.stroke();
    });
}

/**
 * 绘制苔藓斑块
 */
function drawMossPatches() {
    mossPatches.forEach(patch => {
        weatheringCtx.beginPath();
        weatheringCtx.arc(patch.x, patch.y, patch.radius, 0, Math.PI * 2);
        weatheringCtx.fillStyle = patch.color;
        weatheringCtx.fill();
        
        // 苔藓细节
        for (let i = 0; i < 5; i++) {
            const offsetX = (Math.random() - 0.5) * patch.radius;
            const offsetY = (Math.random() - 0.5) * patch.radius;
            weatheringCtx.beginPath();
            weatheringCtx.arc(patch.x + offsetX, patch.y + offsetY, 2, 0, Math.PI * 2);
            weatheringCtx.fillStyle = `rgba(50, 120, 40, 0.6)`;
            weatheringCtx.fill();
        }
    });
}

/**
 * 绘制石块边框
 */
function drawStoneBorder(progress) {
    const centerX = weatheringCanvas.width / 2;
    const centerY = weatheringCanvas.height / 2;
    const stoneWidth = 280;
    const stoneHeight = 160;
    const radius = 15;
    
    weatheringCtx.beginPath();
    weatheringCtx.roundRect(
        centerX - stoneWidth/2,
        centerY - stoneHeight/2,
        stoneWidth,
        stoneHeight,
        radius
    );
    
    // 边框颜色随风化加深
    const borderOpacity = 0.4 + progress * 0.4;
    weatheringCtx.strokeStyle = `rgba(183, 110, 75, ${borderOpacity})`;
    weatheringCtx.lineWidth = 3;
    weatheringCtx.stroke();
    
    // 内阴影效果
    const innerShadow = weatheringCtx.createLinearGradient(
        centerX - stoneWidth/2, centerY - stoneHeight/2,
        centerX + stoneWidth/2, centerY + stoneHeight/2
    );
    innerShadow.addColorStop(0, `rgba(0, 0, 0, ${0.1 + progress * 0.15})`);
    innerShadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    
    weatheringCtx.fillStyle = innerShadow;
    weatheringCtx.fill();
}

/**
 * 绘制风化阶段标签
 */
function drawWeatheringLabels(progress) {
    const labels = ['新建期', '轻微风化', '中度风化', '严重风化', '当前状态'];
    const stages = [0, 0.25, 0.5, 0.75, 1];
    
    let currentStage = '';
    for (let i = stages.length - 1; i >= 0; i--) {
        if (progress >= stages[i]) {
            currentStage = labels[i];
            break;
        }
    }
    
    // 绘制标签背景
    const labelX = weatheringCanvas.width - 140;
    const labelY = 30;
    
    weatheringCtx.fillStyle = 'rgba(183, 110, 75, 0.15)';
    weatheringCtx.fillRect(labelX - 10, labelY - 20, 130, 35);
    
    // 绘制标签文字
    weatheringCtx.font = 'bold 14px "Inter", sans-serif';
    weatheringCtx.fillStyle = '#b76e4b';
    weatheringCtx.textAlign = 'left';
    weatheringCtx.fillText(`阶段: ${currentStage}`, labelX, labelY);
    
    // 绘制年份
    weatheringCtx.font = '12px "Inter", sans-serif';
    weatheringCtx.fillStyle = '#8a7a6a';
    weatheringCtx.fillText(`公元 ${Math.floor(currentYear)} 年`, labelX, labelY + 18);
}

/**
 * 绘制进度条
 */
function drawProgressBar(progress) {
    const barWidth = 240;
    const barHeight = 10;
    const barX = (weatheringCanvas.width - barWidth) / 2;
    const barY = weatheringCanvas.height - 35;
    
    // 背景
    weatheringCtx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    weatheringCtx.fillRect(barX, barY, barWidth, barHeight);
    
    // 进度渐变
    const gradient = weatheringCtx.createLinearGradient(barX, 0, barX + barWidth * progress, 0);
    gradient.addColorStop(0, '#b76e4b');
    gradient.addColorStop(0.5, '#d48c6e');
    gradient.addColorStop(1, '#e67e22');
    
    weatheringCtx.fillStyle = gradient;
    weatheringCtx.fillRect(barX, barY, barWidth * progress, barHeight);
    
    // 边框
    weatheringCtx.strokeStyle = 'rgba(183, 110, 75, 0.6)';
    weatheringCtx.lineWidth = 2;
    weatheringCtx.strokeRect(barX, barY, barWidth, barHeight);
    
    // 进度百分比
    weatheringCtx.font = 'bold 12px "Inter", sans-serif';
    weatheringCtx.fillStyle = '#3e2c1c';
    weatheringCtx.textAlign = 'center';
    weatheringCtx.fillText(`${Math.floor(progress * 100)}%`, barX + barWidth / 2, barY - 8);
}

/**
 * 启动实时数据更新
 */
function startRealtimeDataUpdate() {
    // 石像健康指标微小波动
    setInterval(() => {
        const healthValues = document.querySelectorAll('.health-value');
        healthValues.forEach(el => {
            if (el.classList.contains('good')) {
                const base = 87.3;
                const variation = (Math.random() * 0.6 - 0.3).toFixed(1);
                el.textContent = `${(base + parseFloat(variation)).toFixed(1)}%`;
            }
        });
    }, 5000);
    
    // 表面温度波动
    setInterval(() => {
        const tempEl = document.querySelector('.health-item:nth-child(2) .health-value');
        if (tempEl) {
            const base = 23.5;
            const variation = (Math.random() * 1 - 0.5).toFixed(1);
            tempEl.textContent = `${(base + parseFloat(variation)).toFixed(1)}°C`;
        }
    }, 4000);
}
