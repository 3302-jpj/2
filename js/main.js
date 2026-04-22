/**
 * 洛阳桥数字档案 - 主脚本（优化版）
 * 优化内容：
 * 1. 使用 IIFE 避免全局污染
 * 2. 修复重复声明和未定义变量
 * 3. 提取公共函数，减少代码重复
 * 4. 使用更高效的 DOM 操作
 * 5. 添加防抖节流优化性能
 * 6. 统一错误处理
 */

(function() {
    'use strict';

    // ===== 全局图表实例存储 =====
    const chartInstances = {
        timelineChart: null,
        oysterChart: null,
        tideChart: null,
        visitorChart: null,
        oysterGrowthChart: null,
        weatheringRadarChart: null
    };
    
    // ===== 动画控制标志 =====
    let isHeatmapPlaying = true;
    let heatmapAnimationFrame = null;
    
    // ===== 防抖函数 =====
    function debounce(fn, delay) {
        let timer = null;
        return function(...args) {
            clearTimeout(timer);
            timer = setTimeout(() => fn.apply(this, args), delay);
        };
    }
    
    // ===== 节流函数 =====
    function throttle(fn, delay) {
        let lastTime = 0;
        return function(...args) {
            const now = Date.now();
            if (now - lastTime >= delay) {
                lastTime = now;
                fn.apply(this, args);
            }
        };
    }
    
    // ===== 显示提示消息 =====
    window.showToast = function(message, type = 'info') {
        const toast = document.createElement('div');
        const icons = { success: '✓', error: '✗', info: 'ℹ', warning: '⚠' };
        const colors = {
            success: 'rgba(46, 204, 113, 0.95)',
            error: 'rgba(231, 76, 60, 0.95)',
            info: 'rgba(52, 152, 219, 0.95)',
            warning: 'rgba(243, 156, 18, 0.95)'
        };
        
        toast.style.cssText = `
            position: fixed;
            top: 80px;
            right: 20px;
            background: ${colors[type] || colors.info};
            color: white;
            padding: 12px 24px;
            border-radius: 30px;
            font-weight: 500;
            z-index: 10000;
            animation: slideInRight 0.3s ease-out;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
            font-size: 14px;
        `;
        toast.innerHTML = `${icons[type] || 'ℹ'} ${message}`;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.3s';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    };
    
    // ===== HTML 转义 =====
    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
    
    // ===== 安全获取 DOM 元素 =====
    function $(selector, parent = document) {
        return parent.querySelector(selector);
    }
    
    function $$(selector, parent = document) {
        return parent.querySelectorAll(selector);
    }
    
    // ===== 页面初始化 =====
    document.addEventListener('DOMContentLoaded', function() {
        console.log('洛阳桥数字档案初始化开始...');
        
        // 1. 初始化 model-viewer
        setTimeout(() => initModelViewers(), 100);
        
        // 2. 初始化导航
        initNavigation();
        
        // 3. 初始化动态数据
        initDynamicData();
        
        // 4. 初始化所有面板
        initPanel1Charts();
        initPanel2();
        initPanel3();
        initPanel4();
        
        // 5. 更新时间显示
        updateTimeDisplay();
        setInterval(updateTimeDisplay, 1000);
        
        // 6. 窗口尺寸变化处理（防抖）
        window.addEventListener('resize', debounce(handleWindowResize, 200));
        
        console.log('洛阳桥数字档案初始化完成');
    });
    
    // ===== 侧边栏导航 =====
    function initNavigation() {
        const navItems = $$('.nav-menu li');
        const panels = $$('.panel');
        
        navItems.forEach(item => {
            item.addEventListener('click', function() {
                const targetId = this.getAttribute('data-panel');
                
                // 更新 active 状态
                navItems.forEach(li => li.classList.remove('active'));
                panels.forEach(p => p.classList.remove('active'));
                this.classList.add('active');
                
                const targetPanel = document.getElementById(targetId);
                if (targetPanel) targetPanel.classList.add('active');
                
                // 面板切换时的额外处理
                handlePanelSwitch(targetId);
            });
        });
    }
    
    function handlePanelSwitch(targetId) {
        const modelViewers = {
            panel2: { id: 'bridgeModelViewer', orbit: '45deg 60deg 120%' },
            panel3: { id: 'statueModelViewer', orbit: '0deg 75deg 105%' }
        };
        
        const config = modelViewers[targetId];
        if (config) {
            const viewer = document.getElementById(config.id);
            if (viewer) {
                setTimeout(() => {
                    viewer.style.visibility = 'visible';
                    if (viewer.cameraOrbit) viewer.cameraOrbit = config.orbit;
                    if (typeof viewer.resize === 'function') viewer.resize();
                }, 300);
            }
        }
    }
    
    // ===== 动态数据更新 =====
    function initDynamicData() {
        const elements = {
            pier: document.getElementById('valPier'),
            stele: document.getElementById('valStele'),
            visitors: document.getElementById('valVisitors'),
            tide: document.getElementById('valTide')
        };
        
        if (!elements.pier) return;
        
        let values = { pier: 44, stele: 126, visitors: 21.3, tide: 476 };
        const ranges = {
            pier: { min: 40, max: 48, delta: 5 },
            stele: { min: 115, max: 138, delta: 7 },
            visitors: { min: 17.0, max: 26.5, delta: 1.2 },
            tide: { min: 430, max: 530, delta: 21 }
        };
        
        function updateValue(key, el) {
            const range = ranges[key];
            const delta = (Math.random() * range.delta) - (range.delta / 2);
            let newVal = values[key] + delta;
            newVal = Math.min(range.max, Math.max(range.min, newVal));
            values[key] = key === 'visitors' ? +newVal.toFixed(1) : Math.floor(newVal);
            if (el) el.textContent = values[key];
            return values[key];
        }
        
        function updateAllValues() {
            Object.keys(elements).forEach(key => {
                const newVal = updateValue(key, elements[key]);
                if (elements[key]) {
                    elements[key].style.transition = 'text-shadow 0.15s';
                    elements[key].style.textShadow = '0 0 20px #9ee0ff, 0 0 30px #0077ff';
                    setTimeout(() => {
                        if (elements[key]) elements[key].style.textShadow = '';
                    }, 200);
                }
            });
        }
        
        setInterval(updateAllValues, 3000);
        setTimeout(updateAllValues, 500);
    }
    
    // ===== 面板 1 图表 =====
    function initPanel1Charts() {
        const timelineDom = document.getElementById('timelineChart');
        if (!timelineDom || typeof echarts === 'undefined') return;
        
        chartInstances.timelineChart = echarts.init(timelineDom);
        
        const years = ['北宋', '南宋', '元', '明', '清', '民国', '现代'];
        const majorRepair = [8, 12, 7, 43, 135, 26, 18];
        const minorRepair = [3, 9, 5, 22, 72, 15, 9];
        const cumulative = [11, 20, 27, 70, 205, 241, 259];
        
        chartInstances.timelineChart.setOption({
            tooltip: { trigger: 'axis', backgroundColor: 'rgba(255, 255, 255, 0.95)', borderColor: '#b76e4b', borderWidth: 2 },
            legend: { data: ['大修次数', '小修次数', '累积修葺'], textStyle: { color: '#efe6d7' }, bottom: 5 },
            xAxis: { type: 'category', data: years, axisLabel: { fontWeight: 'bold', color: '#efe6d7' } },
            yAxis: [
                { type: 'value', name: '修葺次数', axisLabel: { color: '#efe6d7' }, splitLine: { lineStyle: { color: 'rgba(207, 167, 118, 0.2)', type: 'dashed' } } },
                { type: 'value', name: '累积次数', axisLabel: { color: '#efe6d7' }, splitLine: { show: false } }
            ],
            series: [
                { name: '大修次数', type: 'bar', data: majorRepair, barWidth: 18, label: { show: true, position: 'top', color: '#ffe4c4' } },
                { name: '小修次数', type: 'bar', data: minorRepair, barWidth: 18, label: { show: true, position: 'top', color: '#fff8dc' } },
                { name: '累积修葺', type: 'line', yAxisIndex: 1, data: cumulative, smooth: true, symbol: 'circle', symbolSize: 10, lineStyle: { color: '#a3d0c0', width: 4 } }
            ]
        });
        
        // 【新增】初始化码头模态框
        initWharfModal();
        
        // 【新增】初始化图层控制动态效果
        initLayerControlAnimation();
        
        // 【新增】初始化地图优雅动态背景
        initMapElegantBackground();
    }
    
    // ===== 图层控制动态效果 =====
    function initLayerControlAnimation() {
        console.log('🎨 初始化图层控制动态效果...');
        
        const layerControl = document.querySelector('#panel1 .layer-control');
        const layerHeader = document.querySelector('#panel1 .layer-header');
        const layerItems = document.querySelectorAll('#panel1 .layer-item');
        
        if (!layerControl || !layerHeader) {
            console.warn('⚠️ 图层控制元素未找到');
            return;
        }
        
        // 1. 头部点击 - 展开/收起
        layerHeader.addEventListener('click', function() {
            layerControl.classList.toggle('collapsed');
            
            // 添加点击反馈动画
            this.style.transform = 'scale(0.98)';
            setTimeout(() => {
                this.style.transform = '';
            }, 150);
            
            const isCollapsed = layerControl.classList.contains('collapsed');
            window.showToast(isCollapsed ? '图层已收起' : '图层已展开', 'info');
        });
        
        // 2. 图层项点击 - 切换显示/隐藏
        layerItems.forEach(item => {
            const layerName = item.dataset.layer;
            const eyeIcon = item.querySelector('i:first-child');
            const opacityText = item.querySelector('.layer-opacity');
            const mapLayer = document.getElementById(layerName + 'Layer');
            
            if (!mapLayer) {
                console.warn(`⚠️ 地图图层 ${layerName} 未找到`);
                return;
            }
            
            // 创建透明度滑块容器（如果不存在）
            let sliderContainer = item.querySelector('.opacity-slider-container');
            if (!sliderContainer) {
                sliderContainer = document.createElement('div');
                sliderContainer.className = 'opacity-slider-container';
                sliderContainer.innerHTML = `
                    <input type="range" class="opacity-slider" min="0" max="100" value="100">
                `;
                item.appendChild(sliderContainer);
                
                // 绑定滑块事件
                const slider = sliderContainer.querySelector('.opacity-slider');
                slider.addEventListener('input', function(e) {
                    e.stopPropagation();
                    const opacity = parseInt(this.value);
                    opacityText.textContent = opacity + '%';
                    mapLayer.style.opacity = opacity / 100;
                    
                    // 实时更新视觉反馈
                    if (opacity < 30) {
                        item.style.opacity = '0.6';
                    } else {
                        item.style.opacity = '1';
                    }
                });
                
                slider.addEventListener('change', function() {
                    const opacity = parseInt(this.value);
                    window.showToast(`${item.querySelector('span:nth-child(2)').textContent} 透明度: ${opacity}%`, 'success');
                });
            }
            
            // 点击图层项 - 切换显示/隐藏
            item.addEventListener('click', function(e) {
                // 如果点击的是滑块，不触发切换
                if (e.target.classList.contains('opacity-slider')) return;
                
                const isActive = this.classList.contains('active');
                
                // 切换 active 状态
                if (isActive) {
                    this.classList.remove('active');
                    eyeIcon.className = 'fas fa-eye-slash';
                    
                    // 添加隐藏动画
                    mapLayer.classList.add('hiding');
                    mapLayer.classList.remove('showing');
                    setTimeout(() => {
                        mapLayer.style.display = 'none';
                    }, 500);
                    
                    window.showToast(`${this.querySelector('span:nth-child(2)').textContent} 已隐藏`, 'warning');
                } else {
                    this.classList.add('active');
                    eyeIcon.className = 'fas fa-eye';
                    
                    // 添加显示动画
                    mapLayer.style.display = 'block';
                    mapLayer.classList.remove('hiding');
                    mapLayer.classList.add('showing');
                    setTimeout(() => {
                        mapLayer.classList.remove('showing');
                    }, 500);
                    
                    window.showToast(`${this.querySelector('span:nth-child(2)').textContent} 已显示`, 'success');
                }
            });
            
            // 双击图层项 - 展开/收起透明度滑块
            item.addEventListener('dblclick', function(e) {
                e.stopPropagation();
                this.classList.toggle('expanded');
                
                const isExpanded = this.classList.contains('expanded');
                if (isExpanded) {
                    window.showToast('调整透明度', 'info');
                }
            });
        });
        
        // 3. 初始动画 - 依次显示图层项
        setTimeout(() => {
            layerItems.forEach((item, index) => {
                setTimeout(() => {
                    item.style.opacity = '0';
                    item.style.transform = 'translateX(-20px)';
                    item.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
                    
                    setTimeout(() => {
                        item.style.opacity = '1';
                        item.style.transform = 'translateX(0)';
                    }, 50);
                }, index * 100);
            });
        }, 500);
        
        console.log('✅ 图层控制动态效果初始化完成');
    }
    
    // ===== 码头模态框功能 =====
    function initPanel2() {
        console.log('初始化面板2...');
        initOysterChart();
        initTideChart();
        initOysterGrowthChart();
        initFoundationAnimation();
        initFloatingAnimation();
        initBridgeModelViewer();
        initTechTagsInteraction();
        initBridgeViewControls();
    }
    
    function initOysterChart() {
        const dom = document.getElementById('oysterChart');
        if (!dom || typeof echarts === 'undefined') return;
        chartInstances.oysterChart = echarts.init(dom);
        chartInstances.oysterChart.setOption({
            tooltip: { trigger: 'axis' },
            xAxis: { type: 'category', data: ['1 年', '3 年', '5 年', '10 年', '20 年', '50 年'] },
            yAxis: { type: 'value', name: '密度 (个/m²)' },
            series: [{ data: [50, 210, 290, 310, 320, 325], type: 'line', smooth: true, lineStyle: { color: '#24755c', width: 4 }, areaStyle: { opacity: 0.3 }, symbol: 'circle', symbolSize: 8 }]
        });
    }
    
    function initTideChart() {
        const dom = document.getElementById('tideChart');
        if (!dom || typeof echarts === 'undefined') return;
        chartInstances.tideChart = echarts.init(dom);
        chartInstances.tideChart.setOption({
            tooltip: { trigger: 'axis' },
            xAxis: { data: ['0:00', '4:00', '8:00', '12:00', '16:00', '20:00'] },
            yAxis: { type: 'value', name: '潮位 (mm)' },
            series: [{ data: [120, 430, 320, 210, 470, 180], type: 'line', smooth: true, lineStyle: { color: '#2f6396', width: 4 }, areaStyle: { opacity: 0.3 } }]
        });
    }
    
    function initOysterGrowthChart() {
        const dom = document.getElementById('oysterGrowthChart');
        if (!dom || typeof echarts === 'undefined') return;
        chartInstances.oysterGrowthChart = echarts.init(dom);
        chartInstances.oysterGrowthChart.setOption({
            grid: { left: '10%', right: '8%', top: '15%', bottom: '10%' },
            xAxis: { type: 'category', data: ['0年', '0.5年', '1年', '2年', '3年', '5年', '10年', '20年'] },
            yAxis: { type: 'value', name: '密度 (个/m²)' },
            series: [{ data: [0, 25, 50, 150, 220, 280, 310, 320], type: 'line', smooth: true, lineStyle: { color: '#24755c', width: 3 }, areaStyle: { opacity: 0.2 } }]
        });
    }
    
    function initFoundationAnimation() {
        const canvas = document.getElementById('foundationCanvas');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        let time = 0;
        
        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#8b7355';
            ctx.fillRect(0, 80, canvas.width, 40);
            
            for (let i = 0; i < 20; i++) {
                const x = (i * 20 + Math.sin(time * 0.5 + i) * 5) % canvas.width;
                const y = 75 + Math.sin(time + i) * 3;
                const size = 5 + Math.sin(time * 0.3 + i) * 3;
                ctx.beginPath();
                ctx.arc(x, y, size, 0, Math.PI * 2);
                ctx.fillStyle = `hsl(${30 + i * 5}, 40%, ${40 + i}%)`;
                ctx.fill();
            }
            
            ctx.fillStyle = '#b76e4b';
            ctx.fillRect(canvas.width / 2 - 15, 40, 30, 40);
            time += 0.02;
            requestAnimationFrame(animate);
        }
        animate();
    }
    
    function initFloatingAnimation() {
        const canvas = document.getElementById('floatingCanvas');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        let time = 0;
        
        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const waterLevel = 80 + Math.sin(time * 0.5) * 10;
            const stoneY = 60 + Math.sin(time * 0.5) * 10;
            
            ctx.fillStyle = 'rgba(74, 160, 181, 0.4)';
            ctx.fillRect(0, waterLevel - 20, canvas.width, 40);
            ctx.fillStyle = '#a8a8a8';
            ctx.fillRect(canvas.width / 2 - 30, stoneY, 60, 15);
            time += 0.015;
            requestAnimationFrame(animate);
        }
        animate();
    }
    
    function initBridgeModelViewer() {
        const viewer = document.getElementById('bridgeModelViewer');
        if (!viewer) return;
        
        viewer.addEventListener('load', () => {
            console.log('洛阳桥 3D 模型加载成功');
            window.showToast('洛阳桥 3D 模型加载完成', 'success');
        });
        viewer.addEventListener('error', () => {
            console.error('洛阳桥 3D 模型加载失败');
            window.showToast('模型加载失败，请检查文件', 'error');
        });
    }
    
    function initTechTagsInteraction() {
        const tags = $$('.tech-tag');
        const viewer = document.getElementById('bridgeModelViewer');
        
        const orbits = {
            foundation: '0deg 75deg 100%',
            oyster: '90deg 70deg 90%',
            floating: '45deg 50deg 110%'
        };
        
        tags.forEach(tag => {
            tag.addEventListener('click', function() {
                tags.forEach(t => t.classList.remove('active'));
                this.classList.add('active');
                const target = this.dataset.target;
                if (viewer && viewer.cameraOrbit && orbits[target]) {
                    viewer.cameraOrbit = orbits[target];
                }
            });
        });
    }
    
    function initBridgeViewControls() {
        const btns = $$('.viewer-container-p2 .view-btn');
        const viewer = document.getElementById('bridgeModelViewer');
        
        const orbits = {
            full: '45deg 60deg 120%',
            foundation: '0deg 75deg 100%',
            pier: '90deg 65deg 90%',
            deck: '0deg 45deg 80%'
        };
        
        btns.forEach(btn => {
            btn.addEventListener('click', function() {
                btns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                const view = this.dataset.view;
                if (viewer && viewer.cameraOrbit && orbits[view]) {
                    viewer.cameraOrbit = orbits[view];
                }
            });
        });
    }
    
    // ===== 面板3初始化 =====
    function initPanel3() {
        console.log('初始化面板3...');
        updateDateDisplay();
        setInterval(updateDateDisplay, 1000);
        initDiagnosticTabs();
        initCauseTabs();
        initStatueViewControls();
        initVisitorChart();
        initHeatmapAnimation();
        initPeriodSelector();
        initTimeline();
        initStatueModelViewer();
        initWeatheringRadarChart();
        initHistoricalSlideshow();
    }
    
    function updateDateDisplay() {
        const el = document.getElementById('liveDate');
        if (!el) return;
        const now = new Date();
        el.textContent = `实时监测 · ${now.toLocaleString('zh-CN')}`;
    }
    
    function initDiagnosticTabs() {
        const tabs = $$('.tab-item');
        const contents = $$('.diagnostic-content');
        const contentMap = { status: 'statusContent', cause: 'causeContent', protection: 'protectionContent' };
        
        tabs.forEach(tab => {
            tab.addEventListener('click', function() {
                const tabId = this.dataset.tab;
                tabs.forEach(t => t.classList.remove('active'));
                this.classList.add('active');
                contents.forEach(c => c.classList.remove('active'));
                const target = document.getElementById(contentMap[tabId]);
                if (target) target.classList.add('active');
            });
        });
    }
    
    function initCauseTabs() {
        const btns = $$('.cause-btn');
        const panels = $$('.cause-panel');
        const panelMap = { physical: 'physicalPanel', chemical: 'chemicalPanel', biological: 'biologicalPanel' };
        
        btns.forEach(btn => {
            btn.addEventListener('click', function() {
                const cause = this.dataset.cause;
                btns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                panels.forEach(p => p.classList.remove('active'));
                const target = document.getElementById(panelMap[cause]);
                if (target) target.classList.add('active');
            });
        });
    }
    
    function initStatueViewControls() {
        const btns = $$('.viewer-container .view-btn');
        const viewer = document.getElementById('statueModelViewer');
        
        const orbits = {
            full: '0deg 75deg 105%',
            face: '0deg 60deg 60%',
            chest: '0deg 70deg 80%',
            base: '0deg 85deg 90%'
        };
        
        btns.forEach(btn => {
            btn.addEventListener('click', function() {
                btns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                const view = this.dataset.view;
                if (viewer && viewer.cameraOrbit && orbits[view]) {
                    viewer.cameraOrbit = orbits[view];
                }
            });
        });
    }
    
    function initVisitorChart() {
        const dom = document.getElementById('visitorChart');
        if (!dom || typeof echarts === 'undefined') return;
        
        chartInstances.visitorChart = echarts.init(dom);
        const hours = ['9:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];
        const data = [3.2, 7.8, 12.6, 18.3, 21.5, 23.1, 19.4, 14.2, 9.8, 5.2, 2.1];
        
        chartInstances.visitorChart.setOption({
            tooltip: { trigger: 'axis' },
            xAxis: { type: 'category', data: hours },
            yAxis: { type: 'value', name: '游客量 (千人)' },
            series: [{ data, type: 'line', smooth: true, lineStyle: { color: '#b76e4b', width: 3 }, areaStyle: { opacity: 0.2 }, symbol: 'circle', symbolSize: 8, markPoint: { data: [{ type: 'max', name: '峰值' }] } }]
        });
        
        chartInstances.visitorChart.__periodData = {
            today: [3.2, 7.8, 12.6, 18.3, 21.5, 23.1, 19.4, 14.2, 9.8, 5.2, 2.1],
            week: [4.5, 8.2, 13.1, 17.8, 22.3, 24.5, 20.1, 15.3, 10.2, 6.1, 2.8],
            month: [3.8, 7.2, 11.5, 16.2, 20.8, 22.5, 18.9, 13.5, 8.9, 4.8, 1.9],
            year: [2.1, 5.5, 9.8, 14.2, 18.5, 19.8, 16.2, 11.5, 7.2, 3.5, 1.2]
        };
    }
    
    function initHeatmapAnimation() {
        const canvas = document.getElementById('heatmapCanvas');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        canvas.width = width;
        canvas.height = height;
        
        function drawHeatmap(timestamp) {
            ctx.clearRect(0, 0, width, height);
            const gradient = ctx.createLinearGradient(0, 0, width, 0);
            gradient.addColorStop(0, '#3498db');
            gradient.addColorStop(0.3, '#5dade2');
            gradient.addColorStop(0.5, '#f1c40f');
            gradient.addColorStop(0.7, '#e67e22');
            gradient.addColorStop(1, '#e74c3c');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, width, height);
            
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
        
        const playBtn = document.getElementById('playHeatmapBtn');
        if (playBtn) {
            playBtn.addEventListener('click', function() {
                isHeatmapPlaying = !isHeatmapPlaying;
                this.innerHTML = isHeatmapPlaying ? '<i class="fas fa-pause"></i> 暂停' : '<i class="fas fa-play"></i> 播放';
            });
        }
    }
    
    function initPeriodSelector() {
        const btns = $$('.period-btn');
        btns.forEach(btn => {
            btn.addEventListener('click', function() {
                btns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                const period = this.dataset.period;
                if (chartInstances.visitorChart && chartInstances.visitorChart.__periodData?.[period]) {
                    chartInstances.visitorChart.setOption({
                        series: [{ data: chartInstances.visitorChart.__periodData[period], animation: true, animationDuration: 500 }]
                    });
                }
            });
        });
    }
    
    function initTimeline() {
        const points = $$('.timeline-point');
        const progressBar = document.querySelector('.timeline-progress');
        
        points.forEach((point, index) => {
            point.addEventListener('click', function() {
                points.forEach(p => p.classList.remove('active'));
                this.classList.add('active');
                if (progressBar) {
                    progressBar.style.width = `${(index / (points.length - 1)) * 100}%`;
                }
            });
        });
    }
    
    function initStatueModelViewer() {
        const viewer = document.getElementById('statueModelViewer');
        if (!viewer) return;
        
        viewer.addEventListener('load', () => {
            console.log('石将军3D模型加载成功');
            window.showToast('石将军3D模型加载完成', 'success');
        });
        viewer.addEventListener('error', () => {
            console.error('石将军3D模型加载失败');
            window.showToast('模型加载失败，请检查文件', 'error');
        });
    }
    
    function initWeatheringRadarChart() {
        const canvas = document.getElementById('weatheringRadarChart');
        if (!canvas || typeof echarts === 'undefined') return;
        
        chartInstances.weatheringRadarChart = echarts.init(canvas);
        chartInstances.weatheringRadarChart.setOption({
            radar: { indicator: [
                { name: '裂纹密度', max: 100 }, { name: '表面剥落', max: 100 },
                { name: '颜色褪变', max: 100 }, { name: '微生物覆盖', max: 100 },
                { name: '结构稳定性', max: 100 }, { name: '孔隙率', max: 100 }
            ], shape: 'circle' },
            series: [{ type: 'radar', data: [
                { value: [75, 68, 82, 45, 60, 58], name: '面部' },
                { value: [52, 48, 55, 38, 70, 45], name: '躯干' },
                { value: [85, 78, 88, 62, 55, 72], name: '衣纹' },
                { value: [28, 25, 32, 20, 85, 18], name: '基座' }
            ], areaStyle: { opacity: 0.2 } }]
        });
    }
    
    function initHistoricalSlideshow() {
        const slides = $$('.slide-item');
        if (slides.length === 0) return;
        
        let currentSlide = 0;
        let slideInterval;
        
        const prevBtn = document.getElementById('slidePrevBtn');
        const nextBtn = document.getElementById('slideNextBtn');
        const indicatorsContainer = document.getElementById('slideshowIndicators');
        
        if (indicatorsContainer) {
            slides.forEach((_, i) => {
                const indicator = document.createElement('div');
                indicator.className = 'indicator' + (i === 0 ? ' active' : '');
                indicator.addEventListener('click', () => goToSlide(i));
                indicatorsContainer.appendChild(indicator);
            });
        }
        
        const indicators = $$('.indicator');
        
        function showSlide(index) {
            slides.forEach(s => s.classList.remove('active'));
            indicators.forEach(i => i.classList.remove('active'));
            currentSlide = index;
            if (slides[currentSlide]) slides[currentSlide].classList.add('active');
            if (indicators[currentSlide]) indicators[currentSlide].classList.add('active');
        }
        
        function goToSlide(index) {
            clearInterval(slideInterval);
            showSlide(index);
            startAutoSlide();
        }
        
        function nextSlide() { goToSlide((currentSlide + 1) % slides.length); }
        function prevSlide() { goToSlide((currentSlide - 1 + slides.length) % slides.length); }
        
        function startAutoSlide() {
            clearInterval(slideInterval);
            slideInterval = setInterval(nextSlide, 5000);
        }
        
        if (prevBtn) prevBtn.addEventListener('click', prevSlide);
        if (nextBtn) nextBtn.addEventListener('click', nextSlide);
        
        showSlide(0);
        startAutoSlide();
    }
    
    // ===== 面板 4 初始化 =====
    function initPanel4() {
        console.log('初始化面板 4...');
        initPoemTabs();
        initStepSlider();
        initGenerativeArt();
        initFootprintMap();
        initLiveDataStream();
        initWishingWall();
        initPoetDetailModal();
    }
    
    function initPoemTabs() {
        const btns = $$('.poem-btn');
        const slides = $$('.poem-slide');
        
        btns.forEach(btn => {
            btn.addEventListener('click', function() {
                const era = this.dataset.era;
                btns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                slides.forEach(s => s.classList.remove('active'));
                
                const target = document.getElementById(era + 'Poem');
                if (target) {
                    target.classList.add('active');
                    const poems = target.querySelectorAll('.poem-content');
                    poems.forEach((poem, i) => poem.style.display = i === 0 ? 'block' : 'none');
                    addPoemNavButtons(target, poems);
                }
            });
        });
    }
    
    function addPoemNavButtons(container, poems) {
        if (container.querySelector('.poem-nav-buttons') || poems.length <= 1) return;
        
        let currentIndex = 0;
        const navContainer = document.createElement('div');
        navContainer.className = 'poem-nav-buttons';
        navContainer.innerHTML = `
            <button class="poem-nav-btn prev" title="上一首"><i class="fas fa-chevron-left"></i></button>
            <button class="poem-nav-btn next" title="下一首"><i class="fas fa-chevron-right"></i></button>
        `;
        container.appendChild(navContainer);
        
        const prevBtn = navContainer.querySelector('.prev');
        const nextBtn = navContainer.querySelector('.next');
        
        function showPoem(index) {
            poems.forEach((poem, i) => poem.style.display = i === index ? 'block' : 'none');
            currentIndex = index;
            if (prevBtn) prevBtn.style.opacity = index === 0 ? '0.5' : '1';
            if (nextBtn) nextBtn.style.opacity = index === poems.length - 1 ? '0.5' : '1';
        }
        
        prevBtn?.addEventListener('click', () => currentIndex > 0 && showPoem(currentIndex - 1));
        nextBtn?.addEventListener('click', () => currentIndex < poems.length - 1 && showPoem(currentIndex + 1));
        showPoem(0);
    }
    
    function initStepSlider() {
        const slider = document.getElementById('stepSlider');
        const stepValue = document.getElementById('currentStepValue');
        const stepMeaning = document.getElementById('stepMeaningText');
        if (!slider) return;
        
        const meanings = [
            { min: 0, max: 100, text: '初出茅庐，人生的起点' },
            { min: 101, max: 300, text: '少年意气，探索世界' },
            { min: 301, max: 500, text: '青年奋斗，追逐梦想' },
            { min: 501, max: 700, text: '中年沉稳，承前启后' },
            { min: 701, max: 900, text: '成熟睿智，收获人生' },
            { min: 901, max: 1060, text: '返璞归真，智慧圆满' }
        ];
        
        slider.addEventListener('input', function() {
            const val = parseInt(this.value);
            if (stepValue) stepValue.textContent = val;
            const meaning = meanings.find(m => val >= m.min && val <= m.max);
            if (stepMeaning && meaning) stepMeaning.textContent = `${val} 步 = ${meaning.text}`;
            updateGenerativeArt(val);
        });
    }
    
    function initGenerativeArt() {
        const canvas = document.getElementById('generativeCanvas');
        if (!canvas) return;
        
        canvas.width = canvas.clientWidth;
        canvas.height = canvas.clientHeight;
        
        generateAbstractArt(canvas, 560, 'sunset', 'abstract');
        
        const colorSelect = document.getElementById('colorStyleSelect');
        const artSelect = document.getElementById('artStyleSelect');
        const resetBtn = document.getElementById('resetArtBtn');
        const saveBtn = document.getElementById('saveArtBtn');
        
        const updateArt = () => {
            const steps = parseInt(document.getElementById('stepSlider')?.value || 560);
            generateAbstractArt(canvas, steps, colorSelect?.value || 'sunset', artSelect?.value || 'abstract');
        };
        
        colorSelect?.addEventListener('change', updateArt);
        artSelect?.addEventListener('change', updateArt);
        resetBtn?.addEventListener('click', updateArt);
        saveBtn?.addEventListener('click', () => {
            const link = document.createElement('a');
            link.download = `洛阳桥艺术-${Date.now()}.png`;
            link.href = canvas.toDataURL();
            link.click();
            window.showToast('作品已保存', 'success');
        });
    }
    
    function generateAbstractArt(canvas, steps, colorStyle, artStyle) {
        const ctx = canvas.getContext('2d');
        const { width, height } = canvas;
        ctx.clearRect(0, 0, width, height);
        
        const palettes = {
            sunset: ['#ff6b6b', '#feca57', '#ff9ff3', '#54a0ff'],
            ocean: ['#0abde3', '#48dbfb', '#00d2d3', '#5f27cd'],
            autumn: ['#ff9f43', '#ee5a24', '#c0392b', '#f39c12'],
            night: ['#0c2461', '#1e3799', '#3c6382', '#a55eea'],
            rainbow: ['#ff0000', '#ffa500', '#ffff00', '#00ff00', '#0000ff', '#4b0082', '#ee82ee']
        };
        
        const colors = palettes[colorStyle] || palettes.sunset;
        const count = Math.min(200, Math.max(10, Math.floor(steps / 5)));
        
        ctx.globalAlpha = 0.7;
        
        const styleHandlers = {
            abstract: () => {
                for (let i = 0; i < count; i++) {
                    ctx.beginPath();
                    ctx.arc(Math.random() * width, Math.random() * height, Math.random() * 40 + 10, 0, Math.PI * 2);
                    ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
                    ctx.fill();
                }
                ctx.strokeStyle = colors[0];
                ctx.lineWidth = 2;
                for (let i = 0; i < count / 3; i++) {
                    ctx.beginPath();
                    ctx.moveTo(Math.random() * width, Math.random() * height);
                    ctx.lineTo(Math.random() * width, Math.random() * height);
                    ctx.stroke();
                }
            },
            impressionist: () => {
                for (let i = 0; i < count * 8; i++) {
                    ctx.beginPath();
                    ctx.arc(Math.random() * width, Math.random() * height, Math.random() * 4 + 1, 0, Math.PI * 2);
                    ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
                    ctx.fill();
                }
            },
            minimalist: () => {
                ctx.strokeStyle = colors[0];
                ctx.lineWidth = 1.5;
                for (let i = 0; i < count / 4; i++) {
                    ctx.beginPath();
                    ctx.moveTo(Math.random() * width, 0);
                    ctx.lineTo(Math.random() * width, height);
                    ctx.stroke();
                }
            },
            expressionist: () => {
                for (let i = 0; i < count; i++) {
                    const size = Math.random() * 60 + 20;
                    ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
                    ctx.fillRect(Math.random() * width - size/2, Math.random() * height - size/2, size, size);
                }
            }
        };
        
        (styleHandlers[artStyle] || styleHandlers.abstract)();
        ctx.globalAlpha = 1;
    }
    
    function updateGenerativeArt(steps) {
        const canvas = document.getElementById('generativeCanvas');
        if (!canvas) return;
        const colorStyle = document.getElementById('colorStyleSelect')?.value || 'sunset';
        const artStyle = document.getElementById('artStyleSelect')?.value || 'abstract';
        generateAbstractArt(canvas, steps, colorStyle, artStyle);
    }
    
    function initFootprintMap() {
        const canvas = document.getElementById('footprintMapCanvas');
        if (!canvas) return;
        
        canvas.width = canvas.clientWidth;
        canvas.height = canvas.clientHeight;
        
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#e8e0d8';
        
        const continents = [
            { x: canvas.width * 0.6, y: canvas.height * 0.2, w: canvas.width * 0.25, h: canvas.height * 0.4 },
            { x: canvas.width * 0.45, y: canvas.height * 0.15, w: canvas.width * 0.15, h: canvas.height * 0.25 },
            { x: canvas.width * 0.45, y: canvas.height * 0.4, w: canvas.width * 0.15, h: canvas.height * 0.35 },
            { x: canvas.width * 0.15, y: canvas.height * 0.15, w: canvas.width * 0.25, h: canvas.height * 0.35 },
            { x: canvas.width * 0.2, y: canvas.height * 0.55, w: canvas.width * 0.15, h: canvas.height * 0.3 },
            { x: canvas.width * 0.75, y: canvas.height * 0.6, w: canvas.width * 0.15, h: canvas.height * 0.25 }
        ];
        
        continents.forEach(cont => {
            ctx.beginPath();
            ctx.ellipse(cont.x + cont.w/2, cont.y + cont.h/2, cont.w/2, cont.h/2, 0, 0, Math.PI * 2);
            ctx.fill();
        });
        
        ctx.fillStyle = '#b76e4b';
        ctx.beginPath();
        ctx.ellipse(canvas.width * 0.7, canvas.height * 0.35, 25, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        
        setInterval(() => {
            const x = Math.random() * canvas.width;
            const y = Math.random() * canvas.height;
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fillStyle = '#e74c3c';
            ctx.fill();
            ctx.beginPath();
            ctx.arc(x, y, 10, 0, Math.PI * 2);
            ctx.strokeStyle = 'rgba(231, 76, 60, 0.4)';
            ctx.stroke();
        }, 3000);
    }
    
    function initLiveDataStream() {
        const streamValues = $$('.stream-value');
        setInterval(() => {
            streamValues.forEach(item => {
                if (item.textContent.includes('m') && item.classList.contains('highlight')) {
                    const current = parseFloat(item.textContent);
                    if (!isNaN(current)) {
                        item.textContent = (current + (Math.random() - 0.5) * 0.1).toFixed(1) + 'm';
                    }
                }
            });
        }, 8000);
    }
    
    function initWishingWall() {
        const container = document.getElementById('wishesContainer');
        const addBtn = document.getElementById('addWishBtn');
        
        if (addBtn) {
            addBtn.addEventListener('click', () => {
                const text = prompt('请输入您的祝福：');
                if (text?.trim()) {
                    addWishCard(container, text.trim());
                    window.showToast('祝福已添加', 'success');
                }
            });
        }
        
        // 自动滚动
        if (container) {
            setInterval(() => {
                container.scrollTop += 1;
                if (container.scrollTop >= container.scrollHeight - container.clientHeight) {
                    container.scrollTop = 0;
                }
            }, 80);
        }
    }
    
    function addWishCard(container, text) {
        const cities = ['北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '西安', '南京', '重庆', '厦门', '泉州'];
        const city = cities[Math.floor(Math.random() * cities.length)];
        const now = new Date();
        const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        const card = document.createElement('div');
        card.className = 'wish-card';
        card.innerHTML = `
            <div class="wish-content">${escapeHtml(text)}</div>
            <div class="wish-footer"><span class="wish-from">📍 ${city}</span><span class="wish-time">${timeStr}</span></div>
        `;
        
        if (container) {
            container.insertBefore(card, container.firstChild);
            while (container.children.length > 20) container.removeChild(container.lastChild);
        }
    }
    
    // ===== 码头模态框功能 =====
    function initWharfModal() {
        // 诗人卡片点击事件
        const poetCards = $$('.poet-card');
        poetCards.forEach(card => {
            card.addEventListener('click', function() {
                const poet = this.dataset.poet;
                if (poet && window.openPoetModal) {
                    window.openPoetModal(poet);
                } else {
                    console.warn('诗人详情功能未加载');
                }
            });
        });
        
        // 关闭模态框
        const closeBtn = document.getElementById('closePoetModal');
        const modal = document.getElementById('poetModal');
        if (closeBtn && modal) {
            closeBtn.addEventListener('click', () => {
                modal.classList.remove('active');
            });
            modal.addEventListener('click', (e) => {
                if (e.target === modal || e.target.classList.contains('poet-modal-overlay')) {
                    modal.classList.remove('active');
                }
            });
        }
    }
    
    // ===== 码头模态框功能 =====
    function initWharfModal() {
        console.log('🔍 开始初始化码头模态框...');
        
        const wharfMarkers = document.querySelectorAll('.wharf-marker');
        const modal = document.getElementById('imageModal');
        const closeBtn = document.querySelector('.close-modal');
        const modalTitle = document.getElementById('modalTitle');
        const modalImage = document.getElementById('modalImage');
        const imageCaption = document.getElementById('imageCaption');
        const modalDescription = document.getElementById('modalDescription');
        const modalMetadata = document.getElementById('modalMetadata');
        
        console.log('📊 找到码头标记数量:', wharfMarkers.length);
        console.log('📊 模态框元素存在:', !!modal);
        
        if (!modal || wharfMarkers.length === 0) {
            console.error('❌ 码头模态框初始化失败：缺少必要元素');
            console.warn('⚠️ 模态框存在:', !!modal, '码头标记数量:', wharfMarkers.length);
            return;
        }
        
        // 码头数据配置
        const wharfData = {
            '万安渡码头': {
                title: '⚓ 万安渡码头',
                image: 'image/wan.jpg',
                caption: '万安渡古渡口遗址（现代）',
                description: '万安渡是洛阳桥的前身，位于洛阳江入海口处。北宋庆历年间（1041-1048 年），泉州郡人李宠在此倡造浮桥，名"万安桥"。这里是宋代泉州港的重要渡口，也是海上丝绸之路的重要节点。',
                metadata: [
                    { label: '建造年代', value: '北宋庆历年间' },
                    { label: '使用时期', value: '北宋 - 元初' },
                    { label: '功能定位', value: '江海联运枢纽' },
                    { label: '历史地位', value: '海丝重要节点' }
                ]
            },
            '洛阳镇码头': {
                title: '⚓ 洛阳镇码头',
                image: 'image/luo.jpg',
                caption: '洛阳镇古码头遗址',
                description: '洛阳镇码头位于洛阳桥北端，是宋代重要的商贸集散地。来自景德镇的瓷器、苏杭的丝绸在此装船，经泉州港运往海外。同时，海外的香料、珍宝也由此输入中国。',
                metadata: [
                    { label: '主要货物', value: '瓷器、丝绸' },
                    { label: '贸易方向', value: '东南亚、阿拉伯' },
                    { label: '繁荣时期', value: '南宋' },
                    { label: '遗址位置', value: '洛阳镇桥北村' }
                ]
            },
            '桥南码头': {
                title: '⚓ 桥南码头',
                image: 'image/qiao.jpg',
                caption: '桥南古码头（现蔡襄祠附近）',
                description: '桥南码头位于洛阳桥南端，现蔡襄祠附近。该码头主要用于海鲜、盐业的装卸运输，是当地渔民的生活物资集散地。码头见证了千年来的渔盐之利。',
                metadata: [
                    { label: '主要货物', value: '海鲜、海盐' },
                    { label: '服务对象', value: '当地渔民' },
                    { label: '现存遗迹', value: '石阶、系船石' },
                    { label: '保护级别', value: '市级文保' }
                ]
            },
            '海丝起点码头': {
                title: '⚓ 海丝起点码头',
                image: 'image/qiao1.jpg',
                caption: '海上丝绸之路起点纪念碑',
                description: '海丝起点码头是宋元时期泉州港的核心区域，来自世界各地的商船在此停泊。中国的瓷器、丝绸从此启航，远销东南亚、印度洋乃至非洲东海岸。这里是古代东方第一大港的重要见证。',
                metadata: [
                    { label: '历史地位', value: '东方第一大港' },
                    { label: '贸易范围', value: '东南亚、印度洋、非洲' },
                    { label: '主要出口', value: '瓷器、丝绸、茶叶' },
                    { label: '繁荣时期', value: '宋元时期' }
                ]
            }
        };
        
        // 为每个码头标记添加点击事件
        wharfMarkers.forEach(marker => {
            console.log('🔘 绑定码头标记:', marker.getAttribute('data-name'));
            
            marker.addEventListener('click', function(e) {
                console.log('✅ 码头被点击:', this.getAttribute('data-name'));
                e.stopPropagation(); // 阻止事件冒泡
                
                const wharfName = this.getAttribute('data-name');
                console.log('📝 获取码头名称:', wharfName);
                
                const data = wharfData[wharfName];
                console.log('📦 查找数据:', !!data, '键名:', wharfName);
                
                if (!data) {
                    console.warn(`⚠️ 未找到 "${wharfName}" 的数据`);
                    console.log('📋 可用数据键名:', Object.keys(wharfData));
                    return;
                }
                
                // 填充模态框内容
                if (modalTitle) modalTitle.textContent = data.title;
                if (modalImage) {
                    modalImage.src = data.image;
                    modalImage.alt = data.caption;
                    // 图片加载失败时的降级处理
                    modalImage.onerror = function() {
                        this.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect fill="%23b76e4b" width="400" height="300"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="white" font-size="20">' + data.title + '</text></svg>';
                    };
                }
                if (imageCaption) imageCaption.textContent = data.caption;
                if (modalDescription) modalDescription.textContent = data.description;
                
                // 填充元数据
                if (modalMetadata) {
                    modalMetadata.innerHTML = data.metadata.map(item => `
                        <div class="metadata-item">
                            <span class="label">${item.label}</span>
                            <span class="value">${item.value}</span>
                        </div>
                    `).join('');
                }
                
                // 显示模态框
                modal.classList.add('active');
                document.body.style.overflow = 'hidden'; // 禁止背景滚动
                
                window.showToast(`打开 ${wharfName}`, 'info');
            });
        });
        
        // 关闭按钮事件
        if (closeBtn) {
            closeBtn.addEventListener('click', closeModal);
        }
        
        // 点击模态框背景关闭
        modal.addEventListener('click', function(e) {
            if (e.target === modal || e.target.classList.contains('modal-content')) {
                closeModal();
            }
        });
        
        // 按 ESC 键关闭
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && modal.classList.contains('active')) {
                closeModal();
            }
        });
        
        // 关闭模态框函数
        function closeModal() {
            modal.classList.remove('active');
            document.body.style.overflow = ''; // 恢复滚动
        }
    }
    
    // 导出到全局作用域，供 map-modules.js 调用
    window.initWharfModal = initWharfModal;
    
    // ===== 3D 模型初始化 =====
    function initModelViewers() {
        console.log('🚀 开始初始化 3D 模型查看器...');
        
        const viewers = [
            { id: 'bridgeModelViewer', name: '桥梁模型', orbit: '45deg 60deg 120%' },
            { id: 'statueModelViewer', name: '石像模型', orbit: '0deg 75deg 105%' }
        ];
        
        viewers.forEach(({ id, name, orbit }) => {
            const viewer = document.getElementById(id);
            if (!viewer) {
                console.warn(`⚠️ 未找到 ${name} 元素`);
                return;
            }
            
            viewer.style.visibility = 'visible';
            viewer.style.display = 'block';
            
            // 检测模型文件大小
            const src = viewer.getAttribute('src');
            if (src) {
                fetch(src, { method: 'HEAD' })
                    .then(res => {
                        const sizeMB = parseInt(res.headers.get('content-length') || '0') / (1024 * 1024);
                        if (sizeMB > 20) {
                            console.warn(`⚠️ ${name} 文件过大: ${sizeMB.toFixed(2)} MB`);
                        }
                    })
                    .catch(() => {});
            }
            
            viewer.addEventListener('load', () => {
                console.log(`✅ ${name} 加载成功`);
                setTimeout(() => {
                    if (viewer.cameraOrbit) viewer.cameraOrbit = orbit;
                }, 500);
            });
            
            viewer.addEventListener('error', (e) => {
                console.error(`❌ ${name} 加载失败:`, e.detail);
                window.showToast(`${name} 加载失败`, 'error');
            });
        });
    }
    
    // ===== 时间显示 =====
    function updateTimeDisplay() {
        const el = document.getElementById('timeDisplay');
        if (el) {
            const now = new Date();
            el.textContent = now.toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
        }
    }
    
/**
 * ========================================
 * Three.js 3D 模型加载器 - 大模型优化版
 * ========================================
 */

class ThreeModelViewer {
    constructor(containerId, modelPath, options = {}) {
        this.containerId = containerId;
        this.modelPath = modelPath;
        this.options = {
            autoRotate: true,
            rotateSpeed: 0.5,
            cameraPosition: { x: 0, y: 1.5, z: 5 },
            orbit: '45deg 60deg 120%',
            progressiveLoading: false, // 启用渐进式加载
            lowPolyPath: null, // 低模路径
            useDraco: true, // 【新增】启用 Draco 解码
            dracoPath: 'js/draco/', // 【修改】使用本地路径
            ...options
        };
        
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.model = null;
        this.mixer = null;
        this.clock = new THREE.Clock();
        this.isAnimating = false;
        this.loadingElement = null;
        this.errorElement = null;
        this.progressElement = null;
        this.progressTextElement = null;
        
        this.init();
    }
    
    /**
     * 初始化场景、相机、渲染器
     */
    init() {
        const container = document.getElementById(this.containerId);
        if (!container) {
            console.error(`❌ 容器 ${this.containerId} 不存在`);
            return;
        }
        
        // 获取 DOM 元素
        this.loadingElement = document.getElementById(`${this.containerId.replace('ModelViewer', '')}Loading`);
        this.errorElement = document.getElementById(`${this.containerId.replace('ModelViewer', '')}Error`);
        this.progressElement = document.getElementById(`${this.containerId.replace('ModelViewer', '')}Progress`);
        this.progressTextElement = document.getElementById(`${this.containerId.replace('ModelViewer', '')}LoadingText`);
        
        // 创建场景
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x1a2a35);
        
        // 创建相机
        const width = container.clientWidth || 800;
        const height = container.clientHeight || 600;
        this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 10000);
        this.camera.position.set(
            this.options.cameraPosition.x,
            this.options.cameraPosition.y,
            this.options.cameraPosition.z
        );
        
        // 创建渲染器 - 针对大模型优化
        const canvas = document.getElementById(`${this.containerId.replace('ModelViewer', '')}Canvas`);
        this.renderer = new THREE.WebGLRenderer({ 
            canvas: canvas,
            antialias: true,
            alpha: true,
            preserveDrawingBuffer: false
        });
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // 限制像素比
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.renderer.physicallyCorrectLights = true;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1;
        
        // 添加光源
        this.setupLights();
        
        // 添加环境光
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);
        
        // 加载模型
        this.loadModel();
        
        // 添加轨道控制器
        this.setupControls();
        
        // 窗口大小调整
        window.addEventListener('resize', () => this.onWindowResize(), false);
        
        // 开始动画循环
        this.animate();
        
        console.log(`✅ Three.js 查看器 ${this.containerId} 初始化完成`);
    }
    
    /**
     * 设置灯光
     */
    setupLights() {
        // 主方向光
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 10, 7);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 1024;
        directionalLight.shadow.mapSize.height = 1024;
        this.scene.add(directionalLight);
        
        // 补光
        const fillLight = new THREE.DirectionalLight(0xffffff, 0.3);
        fillLight.position.set(-5, 5, -7);
        this.scene.add(fillLight);
        
        // 顶部光
        const topLight = new THREE.DirectionalLight(0xffffff, 0.4);
        topLight.position.set(0, 10, 0);
        this.scene.add(topLight);
    }
    
    /**
     * 加载 GLB 模型
     */
    loadModel() {
        const loader = new THREE.GLTFLoader();
        
        // 【新增】配置 Draco 解码器
        if (this.options.useDraco) {
            console.log('🔧 配置 Draco 解码器...');
            
            // 检查 DRACOLoader 是否已加载
            if (typeof THREE.DRACOLoader === 'undefined') {
                console.error('❌ DRACOLoader 未加载，请检查 HTML 中是否包含 DRACOLoader.js');
                // 降级到不启用 Draco
                console.warn('⚠️ 将尝试不启用 Draco 解码器加载模型...');
            } else {
                const dracoLoader = new THREE.DRACOLoader(); // ✅ 使用 THREE.DRACOLoader
                dracoLoader.setDecoderPath(this.options.dracoPath);
                dracoLoader.setDecoderConfig({
                    type: 'js' // 使用 JS 版本解码器
                });
                loader.setDRACOLoader(dracoLoader);
                console.log('✅ Draco 解码器配置完成');
            }
        }
        
        console.log(`🔄 开始加载模型：${this.modelPath}`);
        console.log('⚙️ 渲染器配置:', {
            pixelRatio: this.renderer.getPixelRatio(),
            size: this.renderer.getSize(new THREE.Vector2()),
            memory: this.renderer.info.memory
        });
        
        loader.load(
            this.modelPath,
            // 成功回调
            (gltf) => {
                console.log('✅ 模型加载成功:', gltf);
                
                this.model = gltf.scene;
                
                // 启用阴影
                this.model.traverse((node) => {
                    if (node.isMesh) {
                        node.castShadow = true;
                        node.receiveShadow = true;
                        
                        // 优化材质
                        if (node.material) {
                            node.material.needsUpdate = true;
                        }
                    }
                });
                
                // 添加到场景
                this.scene.add(this.model);
                
                // 调整模型位置和大小
                this.fitModelToScene();
                
                // 播放动画（如果有）
                if (gltf.animations && gltf.animations.length) {
                    this.mixer = new THREE.AnimationMixer(this.model);
                    gltf.animations.forEach((clip) => {
                        this.mixer.clipAction(clip).play();
                    });
                }
                
                // 隐藏加载界面
                this.hideLoading();
                
                // 显示成功提示
                window.showToast('3D 模型加载成功', 'success');
                
                console.log('📊 模型信息:', {
                    childrenCount: this.model.children.length,
                    hasMesh: this.model.getObjectByProperty('type', 'Mesh') ? true : false,
                    animationCount: gltf.animations.length
                });
            },
            // 进度回调
            (xhr) => {
                if (xhr.total > 0) {
                    const percent = (xhr.loaded / xhr.total * 100).toFixed(1);
                    console.log(`📊 加载进度：${percent}%`);
                    
                    if (this.progressElement) {
                        this.progressElement.style.width = `${percent}%`;
                    }
                    if (this.progressTextElement) {
                        this.progressTextElement.textContent = `${percent}%`;
                    }
                }
            },
            // 错误回调
            (error) => {
                console.error('❌ 模型加载失败:', error);
                this.showError(error.message);
                window.showToast(`模型加载失败：${error.message}`, 'error');
            }
        );
    }
    
    /**
     * 自动调整模型适配场景
     */
    fitModelToScene() {
        if (!this.model) return;
        
        // 计算包围盒
        const box = new THREE.Box3().setFromObject(this.model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        
        console.log('📏 模型尺寸:', size);
        console.log('📍 模型中心:', center);
        
        // 居中模型
        this.model.position.x += (box.max.x - box.min.x) / 2 - center.x;
        this.model.position.y += (box.max.y - box.min.y) / 2 - center.y;
        this.model.position.z += (box.max.z - box.min.z) / 2 - center.z;
        
        // 调整相机距离
        const maxDim = Math.max(size.x, size.y, size.z);
        const fov = this.camera.fov * (Math.PI / 180);
        let cameraZ = Math.abs(maxDim / 2 * Math.tan(fov * 2)); // 基础距离
        
        cameraZ *= 1.5; // 放大系数
        cameraZ = Math.max(cameraZ, 2); // 最小距离
        
        // 解析轨道参数 (格式："45deg 60deg 120%")
        const orbitParts = this.options.orbit.split(' ');
        const azimuth = parseFloat(orbitParts[0]) * (Math.PI / 180);
        const polar = parseFloat(orbitParts[1]) * (Math.PI / 180);
        const distanceMult = parseFloat(orbitParts[2]) / 100;
        
        cameraZ *= distanceMult;
        
        // 设置相机位置
        this.camera.position.x = cameraZ * Math.sin(polar) * Math.sin(azimuth);
        this.camera.position.y = cameraZ * Math.cos(polar);
        this.camera.position.z = cameraZ * Math.sin(polar) * Math.cos(azimuth);
        
        // 看向中心
        this.camera.lookAt(0, 0, 0);
        
        console.log('📷 相机位置:', this.camera.position);
    }
    
    /**
     * 设置控制器 - 增强版（支持鼠标拖拽旋转 + 滚轮缩放）
     */
    setupControls() {
        // 简单的鼠标/触摸控制实现
        const canvas = this.renderer.domElement;
        let isDragging = false;
        let previousMousePosition = { x: 0, y: 0 };
        let spherical = { radius: 5, theta: Math.PI / 4, phi: Math.PI / 4 };
        
        // 【新增】缩放动画相关变量
        let targetRadius = spherical.radius;
        let zoomSmoothness = 0.15; // 缩放平滑度（0-1之间，越小越平滑）
        
        const updateCamera = () => {
            this.camera.position.x = spherical.radius * Math.sin(spherical.phi) * Math.sin(spherical.theta);
            this.camera.position.y = spherical.radius * Math.cos(spherical.phi);
            this.camera.position.z = spherical.radius * Math.sin(spherical.phi) * Math.cos(spherical.theta);
            this.camera.lookAt(0, 0, 0);
        };
        
        // 【优化】平滑缩放函数
        const smoothZoom = () => {
            const diff = targetRadius - spherical.radius;
            if (Math.abs(diff) > 0.01) {
                spherical.radius += diff * zoomSmoothness;
                updateCamera();
                requestAnimationFrame(smoothZoom);
            } else {
                spherical.radius = targetRadius;
                updateCamera();
            }
        };
        
        // 鼠标按下事件
        canvas.addEventListener('mousedown', (e) => {
            isDragging = true;
            previousMousePosition = {
                x: e.offsetX || e.clientX,
                y: e.offsetY || e.clientY
            };
            canvas.style.cursor = 'grabbing';
        });
        
        // 鼠标移动事件 - 拖拽旋转
        canvas.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            
            const currentX = e.offsetX || e.clientX;
            const currentY = e.offsetY || e.clientY;
            
            const deltaMove = {
                x: currentX - previousMousePosition.x,
                y: currentY - previousMousePosition.y
            };
            
            spherical.theta -= deltaMove.x * 0.005;
            spherical.phi -= deltaMove.y * 0.005;
            
            // 限制垂直角度（防止翻转）
            spherical.phi = Math.max(0.1, Math.min(Math.PI - 0.1, spherical.phi));
            
            updateCamera();
            
            previousMousePosition = {
                x: currentX,
                y: currentY
            };
        });
        
        // 鼠标释放事件
        canvas.addEventListener('mouseup', () => {
            isDragging = false;
            canvas.style.cursor = 'grab';
        });
        
        canvas.addEventListener('mouseleave', () => {
            isDragging = false;
            canvas.style.cursor = 'grab';
        });
        
        // 【增强】鼠标滚轮缩放 - 支持平滑过渡
        canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            
            // 根据滚轮方向调整目标半径
            const zoomSpeed = 0.5; // 缩放速度
            if (e.deltaY > 0) {
                // 向下滚动 - 缩小（远离）
                targetRadius += zoomSpeed;
            } else {
                // 向上滚动 - 放大（靠近）
                targetRadius -= zoomSpeed;
            }
            
            // 限制缩放范围
            targetRadius = Math.max(1, Math.min(20, targetRadius));
            
            // 启动平滑缩放动画
            smoothZoom();
        }, { passive: false });
        
        // 【新增】双击重置视角
        canvas.addEventListener('dblclick', () => {
            targetRadius = 5; // 重置为默认距离
            smoothZoom();
            window.showToast('视角已重置', 'info');
        });
        
        // 触摸支持 - 单指拖拽旋转
        canvas.addEventListener('touchstart', (e) => {
            if (e.touches.length === 1) {
                isDragging = true;
                previousMousePosition = {
                    x: e.touches[0].clientX,
                    y: e.touches[0].clientY
                };
            }
        }, { passive: false });
        
        // 触摸移动 - 单指旋转
        canvas.addEventListener('touchmove', (e) => {
            if (!isDragging || e.touches.length !== 1) return;
            e.preventDefault();
            
            const deltaMove = {
                x: e.touches[0].clientX - previousMousePosition.x,
                y: e.touches[0].clientY - previousMousePosition.y
            };
            
            spherical.theta -= deltaMove.x * 0.005;
            spherical.phi -= deltaMove.y * 0.005;
            spherical.phi = Math.max(0.1, Math.min(Math.PI - 0.1, spherical.phi));
            
            updateCamera();
            
            previousMousePosition = {
                x: e.touches[0].clientX,
                y: e.touches[0].clientY
            };
        }, { passive: false });
        
        // 触摸结束
        canvas.addEventListener('touchend', () => {
            isDragging = false;
        });
        
        // 【新增】双指捏合缩放（移动端）
        let initialPinchDistance = 0;
        let initialRadius = spherical.radius;
        
        canvas.addEventListener('touchstart', (e) => {
            if (e.touches.length === 2) {
                // 计算两指初始距离
                const dx = e.touches[0].clientX - e.touches[1].clientX;
                const dy = e.touches[0].clientY - e.touches[1].clientY;
                initialPinchDistance = Math.sqrt(dx * dx + dy * dy);
                initialRadius = spherical.radius;
            }
        }, { passive: false });
        
        canvas.addEventListener('touchmove', (e) => {
            if (e.touches.length === 2) {
                e.preventDefault();
                
                // 计算当前两指距离
                const dx = e.touches[0].clientX - e.touches[1].clientX;
                const dy = e.touches[0].clientY - e.touches[1].clientY;
                const currentDistance = Math.sqrt(dx * dx + dy * dy);
                
                // 根据距离变化调整缩放
                const scale = initialPinchDistance / currentDistance;
                targetRadius = initialRadius * scale;
                targetRadius = Math.max(1, Math.min(20, targetRadius));
                
                smoothZoom();
            }
        }, { passive: false });
        
        // 初始化光标样式
        canvas.style.cursor = 'grab';
        
        console.log('✅ 3D控制器初始化完成（支持拖拽旋转 + 滚轮缩放 + 双指捏合）');
    }
    
    /**
     * 动画循环
     */
    animate() {
        requestAnimationFrame(() => this.animate());
        
        const delta = this.clock.getDelta();
        
        // 更新动画混合器
        if (this.mixer) {
            this.mixer.update(delta);
        }
        
        // 自动旋转
        if (this.options.autoRotate && this.model) {
            this.model.rotation.y += this.options.rotateSpeed * 0.01;
        }
        
        // 渲染场景
        this.renderer.render(this.scene, this.camera);
    }
    
    /**
     * 窗口大小调整
     */
    onWindowResize() {
        const container = document.getElementById(this.containerId);
        if (!container) return;
        
        const width = container.clientWidth;
        const height = container.clientHeight;
        
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }
    
    /**
     * 隐藏加载界面
     */
    hideLoading() {
        if (this.loadingElement) {
            this.loadingElement.style.opacity = '0';
            setTimeout(() => {
                this.loadingElement.style.display = 'none';
            }, 500);
        }
    }
    
    /**
     * 显示错误信息
     */
    showError(message) {
        if (this.loadingElement) {
            this.loadingElement.style.display = 'none';
        }
        if (this.errorElement) {
            this.errorElement.style.display = 'flex';
            this.errorElement.querySelector('p').textContent = message;
        }
    }
    
    /**
     * 设置相机轨道
     */
    setCameraOrbit(orbit) {
        this.options.orbit = orbit;
        this.fitModelToScene();
    }
}

// ========================================
// 全局函数 - 供 HTML 按钮调用
// ========================================

let bridgeViewer = null;
let statueViewer = null;

/**
 * 初始化桥梁模型
 */
function initBridgeModelThreeJS() {
    if (bridgeViewer) return; // 避免重复初始化
    
    console.log('🚀 开始初始化桥梁 Three.js 查看器...');
    
    // 检查模型文件大小
    fetch('model/luoyangqiao_compressed_basetoolbox.glb', {method: 'HEAD'})
        .then(response => {
            const sizeMB = response.headers.get('content-length') / (1024 * 1024);
            console.log(`✅ 桥梁模型文件大小：${sizeMB.toFixed(2)} MB (压缩后)`);
            window.showToast(`桥梁模型已加载 (${sizeMB.toFixed(1)}MB)`, 'success');
        })
        .catch(err => console.error('无法检测模型大小:', err));
    
    // 创建查看器实例 - 使用压缩后的文件
    bridgeViewer = new ThreeModelViewer('bridgeModelViewer', 'model/luoyangqiao_compressed_basetoolbox.glb', {
        autoRotate: true,
        rotateSpeed: 0.3,
        cameraPosition: { x: 0, y: 2, z: 8 },
        orbit: '45deg 60deg 150%'
    });
}

/**
 * 初始化石像模型
 */
function initStatueModelThreeJS() {
    if (statueViewer) return; // 避免重复初始化
    
    console.log('🚀 开始初始化石像 Three.js 查看器...');
    
    // 检查模型文件大小
    fetch('model/shijiangjun_compressed_basetoolbox.glb', {method: 'HEAD'})
        .then(response => {
            const sizeMB = response.headers.get('content-length') / (1024 * 1024);
            console.log(`✅ 石像模型文件大小：${sizeMB.toFixed(2)} MB (压缩后)`);
            window.showToast(`石像模型已加载 (${sizeMB.toFixed(1)}MB)`, 'success');
        })
        .catch(err => console.error('无法检测模型大小:', err));
    
    // 创建查看器实例 - 使用压缩后的文件
    // 创建查看器实例 - 使用压缩后的文件
    panel3StatueViewer = new ThreeModelViewer('statueModelViewer', 'model/shijiangjun_compressed_basetoolbox.glb', {
        autoRotate: true,
        rotateSpeed: 0.3,
        cameraPosition: { x: 0, y: 1, z: 5 },
        orbit: '0deg 75deg 100%'
    });
}

/**
 * 重新加载桥梁模型
 */
function retryBridgeModel() {
    location.reload();
}

/**
 * 重新加载石像模型
 */
function retryStatueModel() {
    location.reload();
}

/**
 * 初始化面板 3 的石像模型 (Three.js)
 * 注意：此函数与 initStatueModelThreeJS 功能重复
 * 为保持一致性，直接返回，避免重复初始化
 */
function initPanel3StatueModelThreeJS() {
    console.log('⚠️ 跳过重复的石像模型初始化');
    console.log('ℹ️ 已使用 initStatueModelThreeJS 初始化 statueModelViewer');
    return; // 直接返回，避免重复初始化
}

/**
 * 重新加载面板 3 的石像模型
 */
function retryPanel3StatueModel() {
    location.reload();
}

/**
 * 重新加载石像模型
 */
function retryStatueModel() {
    location.reload();
}

/**
 * 初始化面板 3 的石像模型 (Three.js)
 */
let panel3StatueViewer = null;

function initPanel3StatueModelThreeJS() {
    if (panel3StatueViewer) {
        console.log('⚠️ 石像模型已初始化，跳过重复初始化');
        return; // 避免重复初始化
    }
    
    console.log('🚀 开始初始化面板 3 石像 Three.js 查看器...');
    
    // 检查模型文件大小
    fetch('model/shijiangjun_compressed_basetoolbox.glb', {method: 'HEAD'})
        .then(response => {
            const sizeMB = response.headers.get('content-length') / (1024 * 1024);
            console.log(`✅ 石像模型文件大小：${sizeMB.toFixed(2)} MB (压缩后)`);
            window.showToast(`石像模型已加载 (${sizeMB.toFixed(1)}MB)`, 'success');
        })
        .catch(err => console.error('无法检测模型大小:', err));
    
    // 创建查看器实例 - 使用压缩后的文件
    // 【修复】使用正确的容器 ID：statueModelViewer（与 HTML 一致）
    panel3StatueViewer = new ThreeModelViewer('statueModelViewer', 'model/shijiangjun_compressed_basetoolbox.glb', {
        autoRotate: true,
        rotateSpeed: 0.3,
        cameraPosition: { x: 0, y: 1, z: 5 },
        orbit: '0deg 75deg 100%'
    });
    
    console.log('✅ 石像模型初始化完成，鼠标控制已启用');
}

/**
 * 重新加载面板 3 的石像模型
 */
function retryPanel3StatueModel() {
    location.reload();
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 延迟初始化 Three.js 查看器
    setTimeout(() => {
        initBridgeModelThreeJS();
        // 初始化面板 3 的石像模型
        setTimeout(() => {
            initPanel3StatueModelThreeJS();
        }, 1000);
    }, 500);
});

    // ===== 窗口大小变化处理 =====
    function handleWindowResize() {
        Object.values(chartInstances).forEach(chart => {
            if (chart && !chart.isDisposed?.()) chart.resize();
        });
    }
    
    // ===== 导出全局函数供 poet-data.js 调用 =====
    window.showToast = window.showToast || function() {};
    window.escapeHtml = escapeHtml;
    
})();
