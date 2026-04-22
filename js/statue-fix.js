// ========================================
// 板块三石将军3D模型修复脚本 - 内嵌 ThreeModelViewer 类
// ========================================

/**
 * ThreeModelViewer 类 - 直接在此定义，避免依赖 main.js
 */
if (typeof ThreeModelViewer === 'undefined') {
    class ThreeModelViewer {
        constructor(containerId, modelPath, options = {}) {
            this.containerId = containerId;
            this.modelPath = modelPath;
            this.options = {
                autoRotate: true,
                rotateSpeed: 0.5,
                cameraPosition: { x: 0, y: 1.5, z: 5 },
                orbit: '45deg 60deg 120%',
                useDraco: true,
                dracoPath: 'js/draco/',
                ...options
            };
            
            this.scene = null;
            this.camera = null;
            this.renderer = null;
            this.model = null;
            this.mixer = null;
            this.clock = new THREE.Clock();
            this.loadingElement = null;
            this.errorElement = null;
            this.progressElement = null;
            this.progressTextElement = null;
            
            this.init();
        }
        
        init() {
            const container = document.getElementById(this.containerId);
            if (!container) {
                console.error(`❌ 容器 ${this.containerId} 不存在`);
                return;
            }
            
            this.loadingElement = document.getElementById(`${this.containerId.replace('ModelViewer', '')}Loading`);
            this.errorElement = document.getElementById(`${this.containerId.replace('ModelViewer', '')}Error`);
            this.progressElement = document.getElementById(`${this.containerId.replace('ModelViewer', '')}Progress`);
            this.progressTextElement = document.getElementById(`${this.containerId.replace('ModelViewer', '')}LoadingText`);
            
            this.scene = new THREE.Scene();
            this.scene.background = new THREE.Color(0x1a2a35);
            
            const width = container.clientWidth || 800;
            const height = container.clientHeight || 600;
            this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 10000);
            this.camera.position.set(
                this.options.cameraPosition.x,
                this.options.cameraPosition.y,
                this.options.cameraPosition.z
            );
            
            const canvas = document.getElementById(`${this.containerId.replace('ModelViewer', '')}Canvas`);
            this.renderer = new THREE.WebGLRenderer({ 
                canvas: canvas,
                antialias: true,
                alpha: true
            });
            this.renderer.setSize(width, height);
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            this.renderer.shadowMap.enabled = true;
            this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
            
            this.setupLights();
            
            const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
            this.scene.add(ambientLight);
            
            this.loadModel();
            this.setupControls();
            
            window.addEventListener('resize', () => this.onWindowResize(), false);
            
            this.animate();
            
            console.log(`✅ Three.js 查看器 ${this.containerId} 初始化完成`);
        }
        
        setupLights() {
            const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
            directionalLight.position.set(5, 10, 7);
            directionalLight.castShadow = true;
            directionalLight.shadow.mapSize.set(1024, 1024);
            this.scene.add(directionalLight);
            
            const fillLight = new THREE.DirectionalLight(0xffffff, 0.3);
            fillLight.position.set(-5, 5, -7);
            this.scene.add(fillLight);
        }
        
        loadModel() {
            const loader = new THREE.GLTFLoader();
            
            if (this.options.useDraco && typeof THREE.DRACOLoader !== 'undefined') {
                const dracoLoader = new THREE.DRACOLoader();
                dracoLoader.setDecoderPath(this.options.dracoPath);
                dracoLoader.setDecoderConfig({ type: 'js' });
                loader.setDRACOLoader(dracoLoader);
                console.log('✅ Draco 解码器配置完成');
            }
            
            console.log(`🔄 开始加载模型：${this.modelPath}`);
            
            loader.load(
                this.modelPath,
                (gltf) => {
                    console.log('✅ 模型加载成功');
                    this.model = gltf.scene;
                    
                    this.model.traverse((node) => {
                        if (node.isMesh) {
                            node.castShadow = true;
                            node.receiveShadow = true;
                        }
                    });
                    
                    this.scene.add(this.model);
                    this.fitModelToScene();
                    
                    if (gltf.animations && gltf.animations.length) {
                        this.mixer = new THREE.AnimationMixer(this.model);
                        gltf.animations.forEach((clip) => {
                            this.mixer.clipAction(clip).play();
                        });
                    }
                    
                    this.hideLoading();
                    
                    if (typeof window.showToast === 'function') {
                        window.showToast('3D 模型加载成功', 'success');
                    }
                },
                (xhr) => {
                    if (xhr.total > 0) {
                        const percent = (xhr.loaded / xhr.total * 100).toFixed(1);
                        if (this.progressElement) {
                            this.progressElement.style.width = `${percent}%`;
                        }
                        if (this.progressTextElement) {
                            this.progressTextElement.textContent = `${percent}%`;
                        }
                    }
                },
                (error) => {
                    console.error('❌ 模型加载失败:', error);
                    this.showError(error.message);
                    if (typeof window.showToast === 'function') {
                        window.showToast(`模型加载失败：${error.message}`, 'error');
                    }
                }
            );
        }
        
        fitModelToScene() {
            if (!this.model) return;
            
            const box = new THREE.Box3().setFromObject(this.model);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());
            
            this.model.position.sub(center);
            
            const maxDim = Math.max(size.x, size.y, size.z);
            const fov = this.camera.fov * (Math.PI / 180);
            let cameraZ = Math.abs(maxDim / 2 * Math.tan(fov * 2)) * 1.5;
            cameraZ = Math.max(cameraZ, 2);
            
            const orbitParts = this.options.orbit.split(' ');
            const azimuth = parseFloat(orbitParts[0]) * (Math.PI / 180);
            const polar = parseFloat(orbitParts[1]) * (Math.PI / 180);
            const distanceMult = parseFloat(orbitParts[2]) / 100;
            
            cameraZ *= distanceMult;
            
            this.camera.position.x = cameraZ * Math.sin(polar) * Math.sin(azimuth);
            this.camera.position.y = cameraZ * Math.cos(polar);
            this.camera.position.z = cameraZ * Math.sin(polar) * Math.cos(azimuth);
            this.camera.lookAt(0, 0, 0);
        }
        
        setupControls() {
            const canvas = this.renderer.domElement;
            let isDragging = false;
            let previousMousePosition = { x: 0, y: 0 };
            let spherical = { radius: 5, theta: Math.PI / 4, phi: Math.PI / 4 };
            
            const updateCamera = () => {
                this.camera.position.x = spherical.radius * Math.sin(spherical.phi) * Math.sin(spherical.theta);
                this.camera.position.y = spherical.radius * Math.cos(spherical.phi);
                this.camera.position.z = spherical.radius * Math.sin(spherical.phi) * Math.cos(spherical.theta);
                this.camera.lookAt(0, 0, 0);
            };
            
            canvas.addEventListener('mousedown', () => isDragging = true);
            canvas.addEventListener('mouseup', () => isDragging = false);
            
            canvas.addEventListener('mousemove', (e) => {
                if (!isDragging) return;
                spherical.theta -= (e.offsetX - previousMousePosition.x) * 0.005;
                spherical.phi -= (e.offsetY - previousMousePosition.y) * 0.005;
                spherical.phi = Math.max(0.1, Math.min(Math.PI - 0.1, spherical.phi));
                updateCamera();
            });
            
            canvas.addEventListener('wheel', (e) => {
                spherical.radius += e.deltaY * 0.01;
                spherical.radius = Math.max(1, Math.min(20, spherical.radius));
                updateCamera();
            });
        }
        
        animate() {
            requestAnimationFrame(() => this.animate());
            
            const delta = this.clock.getDelta();
            if (this.mixer) this.mixer.update(delta);
            if (this.options.autoRotate && this.model) {
                this.model.rotation.y += this.options.rotateSpeed * 0.01;
            }
            
            this.renderer.render(this.scene, this.camera);
        }
        
        onWindowResize() {
            const container = document.getElementById(this.containerId);
            if (!container) return;
            
            const width = container.clientWidth;
            const height = container.clientHeight;
            
            this.camera.aspect = width / height;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(width, height);
        }
        
        hideLoading() {
            if (this.loadingElement) {
                this.loadingElement.style.opacity = '0';
                setTimeout(() => {
                    this.loadingElement.style.display = 'none';
                }, 500);
            }
        }
        
        showError(message) {
            if (this.loadingElement) {
                this.loadingElement.style.display = 'none';
            }
            if (this.errorElement) {
                this.errorElement.style.display = 'flex';
                const p = this.errorElement.querySelector('p');
                if (p) p.textContent = message;
            }
        }
        
        setCameraOrbit(orbit) {
            this.options.orbit = orbit;
            this.fitModelToScene();
        }
    }
    
    // 暴露到全局
    window.ThreeModelViewer = ThreeModelViewer;
    console.log('✅ ThreeModelViewer 类已由 statue-fix.js 定义');
}

/**
 * 初始化石将军3D模型 - 使用 ThreeModelViewer
 */
function initStatueModelThreeJS() {
    console.log('🔧 [修复脚本] 开始初始化石将军3D模型 (ThreeModelViewer)...');
    
    // 清除旧的实例
    if (window.panel3StatueViewer) {
        try {
            if (window.panel3StatueViewer.renderer) {
                window.panel3StatueViewer.renderer.dispose();
            }
        } catch(e) {
            console.log('[修复脚本] 清理旧实例时出错:', e);
        }
        window.panel3StatueViewer = null;
    }
    
    const container = document.getElementById('statueModelViewer');
    if (!container) {
        console.error('❌ [修复脚本] 容器 statueModelViewer 不存在');
        showStatueError('容器不存在');
        return;
    }
    
    // 检查 THREE.js 是否加载
    if (typeof THREE === 'undefined') {
        console.error('❌ [修复脚本] THREE.js 未加载');
        showStatueError('THREE.js 库未加载');
        return;
    }
    
    // 检查 GLTFLoader
    if (typeof THREE.GLTFLoader === 'undefined') {
        console.error('❌ [修复脚本] GLTFLoader 未加载');
        showStatueError('GLTFLoader 未加载');
        return;
    }
    
    console.log('✅ [修复脚本] 所有依赖库已加载，开始创建查看器...');
    
    // 创建查看器实例 - 与洛阳桥完全相同的方式
    try {
        window.panel3StatueViewer = new ThreeModelViewer('statueModelViewer', 'model/shijiangjun_compressed_basetoolbox.glb', {
            autoRotate: true,
            rotateSpeed: 0.3,
            cameraPosition: { x: 0, y: 1, z: 5 },
            orbit: '0deg 75deg 100%',
            useDraco: true,
            dracoPath: 'js/draco/'
        });
        
        console.log('✅ [修复脚本] 石将军查看器创建成功');
        console.log('📦 模型路径: model/shijiangjun_compressed_basetoolbox.glb');
        
        // 添加额外的错误监听
        setTimeout(() => {
            const loadingEl = document.getElementById('statueLoading');
            if (loadingEl && loadingEl.style.display !== 'none') {
                console.warn('⚠️ [修复脚本] 模型加载超时，尝试重新初始化...');
            }
        }, 30000); // 30秒超时检查
        
    } catch (error) {
        console.error('❌ [修复脚本] 创建查看器失败:', error);
        showStatueError('创建查看器失败: ' + error.message);
    }
}

/**
 * 显示石将军模型错误
 */
function showStatueError(message) {
    const errorEl = document.getElementById('statueError');
    const loadingEl = document.getElementById('statueLoading');
    
    if (loadingEl) {
        loadingEl.style.display = 'none';
    }
    
    if (errorEl) {
        errorEl.style.display = 'flex';
        const p = errorEl.querySelector('p');
        if (p) p.textContent = message || '模型加载失败';
    }
}

/**
 * 初始化面板3的石像模型
 */
function initPanel3StatueModelThreeJS() {
    console.log('📦 [修复脚本] 调用 initPanel3StatueModelThreeJS');
    // 直接调用主初始化函数
    initStatueModelThreeJS();
}

/**
 * 手动重试加载石将军模型
 */
function retryStatueModel() {
    console.log('🔄 [修复脚本] 用户手动重试加载石将军模型...');
    
    const errorEl = document.getElementById('statueError');
    const loadingEl = document.getElementById('statueLoading');
    
    if (errorEl) errorEl.style.display = 'none';
    if (loadingEl) {
        loadingEl.style.display = 'flex';
        const progressEl = document.getElementById('statueProgress');
        const textEl = document.getElementById('statueLoadingText');
        if (progressEl) progressEl.style.width = '0%';
        if (textEl) textEl.textContent = '0%';
    }
    
    // 延迟一下再重新初始化
    setTimeout(() => {
        initStatueModelThreeJS();
    }, 500);
}

// 页面加载完成后自动执行修复
document.addEventListener('DOMContentLoaded', function() {
    console.log('🔧 [修复脚本] DOMContentLoaded 事件触发');
    
    // 等待 THREE.js 和相关库加载完成
    setTimeout(() => {
        console.log('⏰ [修复脚本] 开始延迟初始化石将军模型...');
        
        // 检查必要的库是否加载
        if (typeof THREE === 'undefined') {
            console.error('❌ [修复脚本] THREE.js 仍未加载，等待更长时间...');
            setTimeout(() => {
                if (typeof THREE !== 'undefined') {
                    console.log('✅ [修复脚本] THREE.js 最终加载成功，开始初始化...');
                    initStatueModelThreeJS();
                } else {
                    console.error('❌ [修复脚本] THREE.js 加载彻底失败');
                    showStatueError('THREE.js 库加载失败，请刷新页面');
                }
            }, 2000);
            return;
        }
        
        // 检查 ThreeModelViewer 类是否存在
        if (typeof ThreeModelViewer === 'undefined') {
            console.error('❌ [修复脚本] ThreeModelViewer 类未定义，等待 main.js 加载...');
            setTimeout(() => {
                if (typeof ThreeModelViewer !== 'undefined') {
                    console.log('✅ [修复脚本] ThreeModelViewer 类已加载，开始初始化...');
                    initStatueModelThreeJS();
                } else {
                    console.error('❌ [修复脚本] ThreeModelViewer 类加载失败');
                    showStatueError('ThreeModelViewer 类未定义，请刷新页面');
                }
            }, 1000);
            return;
        }
        
        // 执行初始化
        try {
            initStatueModelThreeJS();
        } catch (error) {
            console.error('❌ [修复脚本] 初始化石将军模型失败:', error);
            showStatueError('初始化失败: ' + error.message);
        }
    }, 2000); // 延迟2秒确保所有库加载完成
});

// 初始化视角控制按钮
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        const viewer = window.panel3StatueViewer;
        const buttons = document.querySelectorAll('.viewer-container .view-btn');
        
        const orbits = {
            full: '0deg 75deg 105%',
            face: '0deg 60deg 60%',
            chest: '0deg 70deg 80%',
            base: '0deg 85deg 90%'
        };
        
        buttons.forEach(btn => {
            btn.addEventListener('click', function() {
                buttons.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                const view = this.dataset.view;
                if (viewer && viewer.setCameraOrbit && orbits[view]) {
                    viewer.setCameraOrbit(orbits[view]);
                }
            });
        });
        
        console.log('✅ [修复脚本] 视角控制按钮初始化完成');
    }, 2000);
});

// 导出到全局，供HTML按钮调用
window.retryStatueModel = retryStatueModel;

console.log('✅ [修复脚本] 石将军3D模型修复脚本 (ThreeModelViewer) 已加载并准备就绪');
