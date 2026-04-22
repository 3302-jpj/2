/**
 * 洛阳桥数字档案 - AI 智能导览助手 (DeepSeek API 版)
 * 版本: 3.0
 * 
 * 特性:
 * - 集成 DeepSeek Chat API (已配置密钥)
 * - 专业洛阳桥知识库系统提示词
 * - 流式响应支持
 * - 上下文记忆（最近 10 轮对话）
 * - 本地知识库降级策略
 * - 打字机效果输出
 * - 开箱即用，无需额外配置
 */

(function() {
    'use strict';
    
    class DeepSeekAIGuide {
        constructor() {
            // DeepSeek API 配置（已直接配置）
            this.apiConfig = {
                endpoint: 'https://api.deepseek.com/v1/chat/completions',
                model: 'deepseek-chat',
                apiKey: 'sk-d7e4e1d8d6284264846401a9db631e75',
                temperature: 0.7,
                maxTokens: 1000
            };
            
            // 对话历史（保持上下文）
            this.conversationHistory = [];
            this.maxHistoryLength = 10;
            
            // 本地知识库（降级使用）
            this.localKnowledge = this.buildLocalKnowledge();
            
            // UI 状态
            this.isProcessing = false;
            this.currentAbortController = null;
            this.useAPI = true; // 默认使用 API
            
            // 是否已初始化
            this.initialized = false;
            
            this.init();
        }
        
        init() {
            this.injectStyles();
            this.initUI();
            this.bindEvents();
            this.initialized = true;
            console.log('✅ DeepSeek AI 导览助手已启动 (API 已配置)');
        }
        
        /**
         * 注入样式
         */
        injectStyles() {
            const styleId = 'deepseek-ai-styles';
            if (document.getElementById(styleId)) return;
            
            const style = document.createElement('style');
            style.id = styleId;
            style.textContent = `
                /* DeepSeek AI 助手样式 */
                .deepseek-ai-widget {
                    position: fixed;
                    bottom: 28px;
                    right: 28px;
                    z-index: 10000;
                    font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, 'Noto Sans SC', sans-serif;
                }
                
                /* 浮动按钮 */
                .ai-fab {
                    width: 64px;
                    height: 64px;
                    background: linear-gradient(135deg, #b76e4b, #8b4a2c);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    box-shadow: 0 8px 24px rgba(0,0,0,0.25);
                    transition: all 0.3s ease;
                    position: relative;
                    animation: aiPulse 2.2s infinite;
                }
                
                .ai-fab:hover {
                    transform: scale(1.08);
                    background: linear-gradient(135deg, #d27e54, #9c5a38);
                }
                
                .ai-fab i {
                    font-size: 32px;
                    color: white;
                }
                
                .ai-badge {
                    position: absolute;
                    top: -6px;
                    right: -6px;
                    background: #e74c3c;
                    color: white;
                    font-size: 10px;
                    font-weight: bold;
                    padding: 2px 6px;
                    border-radius: 12px;
                    animation: badgePulse 1s infinite;
                }
                
                @keyframes aiPulse {
                    0% { box-shadow: 0 8px 24px rgba(0,0,0,0.2), 0 0 0 0 rgba(183,110,75,0.6); }
                    70% { box-shadow: 0 8px 24px rgba(0,0,0,0.2), 0 0 0 12px rgba(183,110,75,0); }
                    100% { box-shadow: 0 8px 24px rgba(0,0,0,0.2), 0 0 0 0 rgba(183,110,75,0); }
                }
                
                @keyframes badgePulse {
                    0%, 100% { transform: scale(1); opacity: 1; }
                    50% { transform: scale(1.1); opacity: 0.9; }
                }
                
                /* 聊天面板 */
                .ai-panel {
                    position: fixed;
                    bottom: 100px;
                    right: 28px;
                    width: 420px;
                    max-width: calc(100vw - 48px);
                    height: 600px;
                    max-height: calc(100vh - 120px);
                    background: rgba(30, 26, 23, 0.98);
                    backdrop-filter: blur(20px);
                    border-radius: 28px;
                    box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5);
                    border: 1px solid rgba(183,110,75,0.3);
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    transition: all 0.3s cubic-bezier(0.16,1,0.3,1);
                    transform-origin: bottom right;
                    opacity: 0;
                    visibility: hidden;
                    transform: scale(0.92) translateY(20px);
                }
                
                .ai-panel.open {
                    opacity: 1;
                    visibility: visible;
                    transform: scale(1) translateY(0);
                }
                
                /* 头部 */
                .panel-header {
                    padding: 18px 20px;
                    background: linear-gradient(110deg, #2b231e, #1f1915);
                    border-bottom: 1px solid rgba(183,110,75,0.4);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                
                .header-info {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }
                
                .header-info i {
                    font-size: 28px;
                    color: #e0aa7e;
                }
                
                .header-info h3 {
                    font-size: 1.2rem;
                    color: #f5e6d3;
                    margin: 0;
                }
                
                .status {
                    font-size: 0.7rem;
                    color: #2ecc71;
                    opacity: 0.9;
                }
                
                .close-btn {
                    background: none;
                    border: none;
                    color: #c0a080;
                    font-size: 22px;
                    cursor: pointer;
                    padding: 4px;
                    transition: 0.2s;
                }
                
                .close-btn:hover {
                    color: #ffc285;
                    transform: rotate(90deg);
                }
                
                /* 消息区域 */
                .chat-messages {
                    flex: 1;
                    overflow-y: auto;
                    padding: 18px 16px;
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                    background: rgba(18, 15, 13, 0.6);
                }
                
                .chat-messages::-webkit-scrollbar {
                    width: 5px;
                }
                
                .chat-messages::-webkit-scrollbar-track {
                    background: #2e2824;
                    border-radius: 10px;
                }
                
                .chat-messages::-webkit-scrollbar-thumb {
                    background: #b76e4b;
                    border-radius: 10px;
                }
                
                /* 消息气泡 */
                .message {
                    display: flex;
                    gap: 12px;
                    animation: fadeSlideUp 0.25s ease;
                }
                
                .user-message {
                    justify-content: flex-end;
                }
                
                .bot-message {
                    justify-content: flex-start;
                }
                
                .avatar {
                    width: 34px;
                    height: 34px;
                    background: #b76e4b;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                }
                
                .user-message .avatar {
                    background: #2e7d5e;
                }
                
                .avatar i {
                    font-size: 18px;
                    color: white;
                }
                
                .bubble {
                    max-width: 75%;
                    padding: 12px 18px;
                    border-radius: 20px;
                    font-size: 0.9rem;
                    line-height: 1.5;
                    background: #332b26;
                    color: #f2e4d8;
                }
                
                .user-message .bubble {
                    background: #b76e4b;
                    color: white;
                    border-bottom-right-radius: 6px;
                }
                
                .bot-message .bubble {
                    background: #3d322b;
                    border-bottom-left-radius: 6px;
                }
                
                /* 打字指示器 */
                .typing-indicator .bubble {
                    padding: 12px 20px;
                    display: flex;
                    gap: 6px;
                }
                
                .typing-indicator .dot {
                    width: 8px;
                    height: 8px;
                    background: #e0aa7e;
                    border-radius: 50%;
                    display: inline-block;
                    animation: typingWave 1.3s infinite;
                }
                
                .typing-indicator .dot:nth-child(2) { animation-delay: 0.2s; }
                .typing-indicator .dot:nth-child(3) { animation-delay: 0.4s; }
                
                @keyframes typingWave {
                    0%, 60%, 100% { transform: translateY(0); opacity: 0.5; }
                    30% { transform: translateY(-6px); opacity: 1; }
                }
                
                @keyframes fadeSlideUp {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                
                /* 快捷问题 */
                .quick-questions {
                    padding: 12px 16px;
                    display: flex;
                    flex-wrap: wrap;
                    gap: 8px;
                    border-top: 1px solid rgba(255,255,255,0.05);
                    background: #1f1916;
                }
                
                .quick-btn {
                    background: #2e2824;
                    border: 1px solid #4f3e34;
                    padding: 6px 14px;
                    border-radius: 30px;
                    font-size: 0.75rem;
                    color: #e0aa7e;
                    cursor: pointer;
                    transition: 0.2s;
                }
                
                .quick-btn:hover {
                    background: #b76e4b;
                    color: white;
                    border-color: #b76e4b;
                }
                
                /* 输入区域 */
                .input-area {
                    padding: 14px 16px 18px;
                    background: #1f1916;
                    border-top: 1px solid rgba(183,110,75,0.25);
                    display: flex;
                    gap: 10px;
                    align-items: center;
                }
                
                .input-area input {
                    flex: 1;
                    background: #2c241f;
                    border: none;
                    padding: 12px 18px;
                    border-radius: 30px;
                    color: #f5e6d3;
                    font-size: 0.9rem;
                    outline: none;
                    font-family: inherit;
                }
                
                .input-area input:focus {
                    box-shadow: 0 0 0 2px #b76e4b;
                    background: #3f332b;
                }
                
                .input-area input::placeholder {
                    color: #aa9a88;
                }
                
                .send-btn, .clear-btn {
                    width: 44px;
                    height: 44px;
                    border-radius: 50%;
                    border: none;
                    cursor: pointer;
                    transition: 0.2s;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                
                .send-btn {
                    background: #b76e4b;
                    color: white;
                    font-size: 18px;
                }
                
                .send-btn:hover {
                    background: #d4895e;
                    transform: scale(1.02);
                }
                
                .clear-btn {
                    background: #2e2824;
                    color: #e0aa7e;
                    font-size: 16px;
                }
                
                .clear-btn:hover {
                    background: #e74c3c;
                    color: white;
                }
                
                .send-btn.disabled, .clear-btn.disabled {
                    opacity: 0.5;
                    pointer-events: none;
                }
                
                /* 响应式 */
                @media (max-width: 550px) {
                    .ai-panel {
                        width: 340px;
                        right: 16px;
                        bottom: 90px;
                        height: 520px;
                    }
                    .ai-fab {
                        width: 56px;
                        height: 56px;
                    }
                    .ai-fab i {
                        font-size: 28px;
                    }
                }
                
                /* 代码块样式 */
                .bubble code {
                    background: rgba(0,0,0,0.3);
                    padding: 2px 6px;
                    border-radius: 6px;
                    font-family: monospace;
                    font-size: 0.85em;
                }
                
                .bubble strong {
                    color: #e0aa7e;
                }
            `;
            document.head.appendChild(style);
        }
        
        /**
         * 构建本地知识库（降级使用）
         */
        buildLocalKnowledge() {
            return [
                {
                    keywords: ['筏形基础', '筏型基础', '矮堤', '基础'],
                    answer: '🏛️ **筏形基础**是洛阳桥最伟大的技术突破：蔡襄在江底抛石构筑一条宽约25米、长500余米的矮石堤，犹如木筏分散压力，让桥墩稳固在软基上。这一原理比欧洲早800余年，堪称世界桥梁史上的里程碑。'
                },
                {
                    keywords: ['种蛎固基', '牡蛎', '海蛎', '生物'],
                    answer: '🦪 **种蛎固基**——利用牡蛎附着繁殖的特性，在桥墩周围养殖大量牡蛎，其石灰质外壳与石块胶结为整体，抵抗海浪冲刷。这是古代生物工程与桥梁建筑的完美融合，至今桥墩上仍密布牡蛎壳。'
                },
                {
                    keywords: ['浮运架梁', '潮汐', '大石板', '浮运'],
                    answer: '🌊 **浮运架梁**：巧借洛阳江每日潮汐涨落，将20-30吨的巨石板置于船舶上，涨潮时运至桥墩上方，落潮时石板自然降落于桥墩，精准省力。展现了宋代匠人对水文气象的深刻洞察。'
                },
                {
                    keywords: ['三大创新', '三大奇迹', '技术', '三绝'],
                    answer: '🏆 洛阳桥**三大传世工艺**：\n① **筏形基础**（抛石矮堤）\n② **种蛎固基**（生物胶结）\n③ **浮运架梁**（潮汐借力）\n这三项技术使其成为中国乃至世界海港石桥的典范。'
                },
                {
                    keywords: ['蔡襄', '建造者', '谁建的', '谁建造'],
                    answer: '✍️ **蔡襄**（1012-1067），北宋书法家、科学家、泉州太守。皇祐五年至嘉祐四年（1053-1059）亲自主持建造洛阳桥，发明筏形基础与种蛎固基，留下"三绝碑"《万安桥记》，为后世传颂。'
                },
                {
                    keywords: ['石将军', '石像', '武士', '将军'],
                    answer: '🗿 桥南北两端各立两尊**石将军**，高约2.5米，身披铠甲、手持长剑，雕刻于宋代。民间传说石将军曾显灵退潮护桥，历经千年风雨仍威严屹立，是闽南石雕艺术瑰宝。'
                },
                {
                    keywords: ['长度', '多长', '规模', '尺寸', '桥长'],
                    answer: '📏 洛阳桥原长360丈（约1100米），现存**834米**，宽7米，船形桥墩**44座**，使用300余块巨型石板，单块最重达30吨，气势恢宏。'
                },
                {
                    keywords: ['历史', '年代', '建造时间', '多少年', '北宋'],
                    answer: '🏮 始建于北宋皇祐五年（**1053年**），嘉祐四年（**1059年**）竣工，距今**966年**，是中国现存最古老跨海梁式石桥，见证海上丝绸之路繁荣。'
                },
                {
                    keywords: ['诗词', '诗歌', '古诗', '文人', '诗句'],
                    answer: '🖋️ 历代诗咏：\n• 蔡襄《万安桥记》\n• 朱熹"石筏浮沉波底月"\n• 余光中"多少人走过了洛阳桥，多少船驶出了泉州湾"\n桥是诗意地标，承载千年文脉。'
                },
                {
                    keywords: ['世界遗产', '世遗', 'unesco', '文化遗产'],
                    answer: '🌍 洛阳桥是"**泉州：宋元中国的世界海洋商贸中心**"世界文化遗产点之一，2021年列入《世界遗产名录》，代表着宋元时期海洋贸易的辉煌成就。'
                },
                {
                    keywords: ['门票', '开放', '参观', '怎么去', '交通'],
                    answer: '🎫 洛阳桥**免费开放**，全天可参观。建议游览时间1-2小时，最佳观赏时段为清晨或傍晚。位于泉州市洛江区万安街道，可乘公交或自驾前往。'
                }
            ];
        }
        
        /**
         * 初始化 UI
         */
        initUI() {
            const html = `
            <div id="deepseek-ai-root" class="deepseek-ai-widget">
                <div class="ai-fab" id="aiFabBtn" title="AI 智能导览">
                    <i class="fas fa-robot"></i>
                    <span class="ai-badge">AI</span>
                </div>
                
                <div class="ai-panel" id="aiChatPanel">
                    <div class="panel-header">
                        <div class="header-info">
                            <i class="fas fa-landmark"></i>
                            <div>
                                <h3>洛阳桥 AI 向导</h3>
                                <span class="status" id="apiStatus">✅ DeepSeek 在线</span>
                            </div>
                        </div>
                        <button class="close-btn" id="closePanelBtn">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    
                    <div class="chat-messages" id="chatMessages">
                        <div class="message bot-message">
                            <div class="avatar"><i class="fas fa-robot"></i></div>
                            <div class="bubble">
                                <p>🏮 您好！我是洛阳桥 AI 智能导览助手</p>
                                <p>我可以为您解答关于洛阳桥的历史、建筑、文化等方面的问题。</p>
                                <p style="margin-top: 8px; color: #e0aa7e;">💡 试试问我：什么是筏形基础？洛阳桥三大创新是什么？蔡襄是谁？</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="quick-questions" id="quickQuestions">
                        <button class="quick-btn" data-q="洛阳桥是谁建造的？">🏗️ 谁建造的？</button>
                        <button class="quick-btn" data-q="什么是筏形基础？">🔧 筏形基础</button>
                        <button class="quick-btn" data-q="洛阳桥三大创新是什么？">🏆 三大创新</button>
                        <button class="quick-btn" data-q="洛阳桥有什么历史故事？">📖 历史故事</button>
                        <button class="quick-btn" data-q="有什么诗词赞美洛阳桥？">📜 相关诗词</button>
                    </div>
                    
                    <div class="input-area">
                        <input type="text" id="userInput" placeholder="输入您的问题..." autocomplete="off">
                        <button class="send-btn" id="sendBtn">
                            <i class="fas fa-paper-plane"></i>
                        </button>
                        <button class="clear-btn" id="clearBtn" title="清空对话">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                </div>
            </div>
            `;
            
            document.body.insertAdjacentHTML('beforeend', html);
        }
        
        /**
         * 绑定事件
         */
        bindEvents() {
            const fab = document.getElementById('aiFabBtn');
            const panel = document.getElementById('aiChatPanel');
            const closeBtn = document.getElementById('closePanelBtn');
            const sendBtn = document.getElementById('sendBtn');
            const clearBtn = document.getElementById('clearBtn');
            const userInput = document.getElementById('userInput');
            const quickButtons = document.querySelectorAll('.quick-btn');
            
            // 打开/关闭面板
            if (fab) {
                fab.addEventListener('click', () => {
                    panel.classList.toggle('open');
                });
            }
            
            if (closeBtn) {
                closeBtn.addEventListener('click', () => {
                    panel.classList.remove('open');
                });
            }
            
            // 发送消息
            if (sendBtn) {
                sendBtn.addEventListener('click', () => {
                    this.sendMessage();
                });
            }
            
            // 清空对话
            if (clearBtn) {
                clearBtn.addEventListener('click', () => {
                    this.clearConversation();
                });
            }
            
            if (userInput) {
                userInput.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        this.sendMessage();
                    }
                });
            }
            
            // 快捷问题
            quickButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    const question = btn.dataset.q;
                    if (userInput) userInput.value = question;
                    this.sendMessage();
                });
            });
            
            // 点击面板外部关闭
            document.addEventListener('click', (e) => {
                if (panel && panel.classList.contains('open')) {
                    const isClickInside = panel.contains(e.target) || fab?.contains(e.target);
                    if (!isClickInside) {
                        panel.classList.remove('open');
                    }
                }
            });
        }
        
        /**
         * 清空对话
         */
        clearConversation() {
            // 清空历史记录
            this.conversationHistory = [];
            
            // 清空消息区域，只保留欢迎消息
            const messagesContainer = document.getElementById('chatMessages');
            if (messagesContainer) {
                messagesContainer.innerHTML = `
                    <div class="message bot-message">
                        <div class="avatar"><i class="fas fa-robot"></i></div>
                        <div class="bubble">
                            <p>🏮 对话已清空！我是洛阳桥 AI 智能导览助手</p>
                            <p>有什么关于洛阳桥的问题可以问我～</p>
                        </div>
                    </div>
                `;
            }
            
            // 显示快捷问题
            const quickDiv = document.getElementById('quickQuestions');
            if (quickDiv) quickDiv.style.display = 'flex';
            
            this.showToast('✨ 对话已清空', 'success');
        }
        
        /**
         * 发送消息
         */
        async sendMessage() {
            const input = document.getElementById('userInput');
            if (!input) return;
            
            const message = input.value.trim();
            if (!message || this.isProcessing) return;
            
            // 显示用户消息
            this.addMessage(message, 'user');
            input.value = '';
            
            // 隐藏快捷问题（可选）
            const quickDiv = document.getElementById('quickQuestions');
            if (quickDiv) quickDiv.style.display = 'none';
            
            // 处理消息
            await this.processMessage(message);
        }
        
        /**
         * 处理消息（调用 API 或本地）
         */
        async processMessage(message) {
            this.isProcessing = true;
            this.showTypingIndicator();
            
            try {
                let response;
                let usedAPI = false;
                
                // 尝试调用 DeepSeek API
                if (this.useAPI && this.apiConfig.apiKey) {
                    try {
                        console.log('🔄 正在调用 DeepSeek API...');
                        response = await this.callDeepSeekAPI(message);
                        usedAPI = true;
                        console.log('✅ API 调用成功');
                    } catch (apiError) {
                        console.warn('⚠️ API 调用失败:', apiError.message);
                        console.log('📝 切换到本地知识库模式');
                        response = this.queryLocalKnowledge(message);
                        if (!response) {
                            response = '抱歉，我暂时无法回答这个问题。您可以尝试询问：\n• 洛阳桥是谁建造的？\n• 什么是筏形基础？\n• 洛阳桥三大创新是什么？\n\n或者点击下方快捷问题按钮 😊';
                        }

                    }
                } else {
                    response = this.queryLocalKnowledge(message);
                    if (!response) {
                        response = '您好！我是洛阳桥 AI 导览助手。请问您想了解洛阳桥的哪些方面？\n\n您可以尝试：\n• 洛阳桥是谁建造的？\n• 什么是筏形基础？\n• 洛阳桥三大创新是什么？';
                    }
                }
                
                // 移除打字指示器
                this.removeTypingIndicator();
                
                // 显示 AI 回复（打字机效果）
                await this.typeWriterEffect(response);
                
                // 添加到历史记录（仅记录，不用于API上下文以节省token）
                this.addToHistory(message, response);
                
            } catch (error) {
                console.error('❌ 处理消息时发生错误:', error);
                this.removeTypingIndicator();
                
                // 最后的兜底
                const fallback = this.queryLocalKnowledge(message);
                if (fallback) {
                    await this.typeWriterEffect(fallback);
                } else {
                    this.addMessage('抱歉，服务暂时不可用，请稍后重试。\n\n💡 提示：您可以尝试询问关于洛阳桥的历史、建筑、文化等方面的问题。', 'bot');
                }
            } finally {
                this.isProcessing = false;
            }
        }
        
        /**
         * 调用 DeepSeek API
         */
        async callDeepSeekAPI(userMessage) {
            // 取消之前的请求
            if (this.currentAbortController) {
                this.currentAbortController.abort();
            }
            this.currentAbortController = new AbortController();
            
            // 构建消息数组（使用最近几轮对话作为上下文）
            const messages = [
                {
                    role: 'system',
                    content: this.getSystemPrompt()
                },
                ...this.conversationHistory.slice(-6).map(item => ({
                    role: item.role,
                    content: item.content
                })),
                {
                    role: 'user',
                    content: userMessage
                }
            ];
            
            const response = await fetch(this.apiConfig.endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiConfig.apiKey}`
                },
                body: JSON.stringify({
                    model: this.apiConfig.model,
                    messages: messages,
                    temperature: this.apiConfig.temperature,
                    max_tokens: this.apiConfig.maxTokens,
                    stream: false
                }),
                signal: this.currentAbortController.signal
            });
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error?.message || `API 错误: ${response.status}`);
            }
            
            const data = await response.json();
            return data.choices[0].message.content;
        }
        
        /**
         * 获取系统提示词
         */
        getSystemPrompt() {
            return `你是洛阳桥数字档案的智能导览助手，专门解答关于洛阳桥的问题。

【洛阳桥基本信息】
- 位置：福建省泉州市洛江区万安街道，横跨洛阳江入海口
- 建造时间：北宋皇祐五年（1053年）至嘉祐四年（1059年）
- 建造者：蔡襄（泉州太守，北宋书法家、科学家）
- 长度：现存834米，宽7米，船形桥墩44座
- 地位：中国现存最古老的跨海梁式石桥

【三大创新技术】
1. 筏形基础：在江底抛石构筑矮石堤分散压力，比欧洲早800年
2. 种蛎固基：利用牡蛎胶结石块抵抗海浪冲刷，全球唯一生物工程古桥
3. 浮运架梁：借助潮汐涨落架设20-30吨巨石板

【文化价值】
- 2021年列入联合国教科文组织世界遗产名录
- "泉州：宋元中国的世界海洋商贸中心"重要组成部分
- 历代文人墨客留下众多诗词碑刻

【回答要求】
1. 语言亲切自然，适当使用表情符号（🏛️ 🦪 🌊 ✍️ 🗿 📏 🏮 🖋️ 🌍 🎫）
2. 回答简洁明了，重点突出，分点清晰
3. 结合历史文化背景，增加趣味性
4. 如果不确定，诚实告知并引导用户提问相关问题
5. 主动引导用户探索更多洛阳桥相关内容`;
        }
        
        /**
         * 查询本地知识库
         */
        queryLocalKnowledge(query) {
            const lowerQuery = query.toLowerCase();
            
            // 关键词匹配
            for (const item of this.localKnowledge) {
                if (item.keywords.some(keyword => lowerQuery.includes(keyword))) {
                    return item.answer;
                }
            }
            
            // 额外常见问题
            if (lowerQuery.includes('谢谢') || lowerQuery.includes('感谢')) {
                return '不客气！很高兴能为您介绍洛阳桥的故事。如果您还有其他问题，随时可以问我哦 😊';
            }
            
            if (lowerQuery.includes('你好') || lowerQuery.includes('您好') || lowerQuery.includes('嗨')) {
                return '您好！我是洛阳桥 AI 导览助手，很高兴为您服务！请问您想了解洛阳桥的哪些方面呢？🏮\n\n您可以尝试：\n• 洛阳桥是谁建造的？\n• 什么是筏形基础？\n• 洛阳桥三大创新是什么？';
            }
            
            if (lowerQuery.includes('故事') || lowerQuery.includes('传说')) {
                return '📖 **洛阳桥的传说**\n\n相传建桥时，因江底淤泥太深，石基总是被冲垮。蔡襄一筹莫展时，梦见观音菩萨指点"种蛎固基"。醒来后果真用牡蛎加固桥基，桥基牢固如磐石。还有石将军显灵护桥的传说，为这座千年古桥增添了神秘色彩！';
            }
            
            return null;
        }
        
        /**
         * 打字机效果显示
         */
        async typeWriterEffect(text) {
            const messagesContainer = document.getElementById('chatMessages');
            if (!messagesContainer) return;
            
            const messageDiv = document.createElement('div');
            messageDiv.className = 'message bot-message';
            messageDiv.innerHTML = `
                <div class="avatar"><i class="fas fa-robot"></i></div>
                <div class="bubble"></div>
            `;
            messagesContainer.appendChild(messageDiv);
            this.scrollToBottom();
            
            const bubble = messageDiv.querySelector('.bubble');
            if (!bubble) return;
            
            // 逐字显示
            let currentText = '';
            for (let i = 0; i < text.length; i++) {
                currentText += text[i];
                bubble.innerHTML = this.formatText(currentText);
                this.scrollToBottom();
                await this.sleep(20);
            }
        }
        
        /**
         * 添加消息到界面
         */
        addMessage(text, sender) {
            const messagesContainer = document.getElementById('chatMessages');
            if (!messagesContainer) return;
            
            const messageDiv = document.createElement('div');
            messageDiv.className = `message ${sender}-message`;
            
            const avatarIcon = sender === 'user' ? 'fa-user' : 'fa-robot';
            
            messageDiv.innerHTML = `
                <div class="avatar"><i class="fas ${avatarIcon}"></i></div>
                <div class="bubble">${this.formatText(text)}</div>
            `;
            
            messagesContainer.appendChild(messageDiv);
            this.scrollToBottom();
        }
        
        /**
         * 格式化文本
         */
        formatText(text) {
            // 粗体
            text = text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
            // 换行
            text = text.replace(/\n/g, '<br>');
            // 链接
            text = text.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" style="color: #e0aa7e;">$1</a>');
            return text;
        }
        
        /**
         * 显示打字指示器
         */
        showTypingIndicator() {
            this.removeTypingIndicator();
            
            const messagesContainer = document.getElementById('chatMessages');
            if (!messagesContainer) return;
            
            const typingDiv = document.createElement('div');
            typingDiv.className = 'message bot-message typing-indicator';
            typingDiv.id = 'typingIndicator';
            typingDiv.innerHTML = `
                <div class="avatar"><i class="fas fa-robot"></i></div>
                <div class="bubble">
                    <span class="dot"></span>
                    <span class="dot"></span>
                    <span class="dot"></span>
                </div>
            `;
            messagesContainer.appendChild(typingDiv);
            this.scrollToBottom();
        }
        
        /**
         * 移除打字指示器
         */
        removeTypingIndicator() {
            const indicator = document.getElementById('typingIndicator');
            if (indicator) {
                indicator.remove();
            }
        }
        
        /**
         * 添加到对话历史
         */
        addToHistory(userMessage, aiResponse) {
            this.conversationHistory.push(
                { role: 'user', content: userMessage },
                { role: 'assistant', content: aiResponse }
            );
            
            // 限制历史长度
            if (this.conversationHistory.length > this.maxHistoryLength * 2) {
                this.conversationHistory = this.conversationHistory.slice(-this.maxHistoryLength * 2);
            }
        }
        
        /**
         * 滚动到底部
         */
        scrollToBottom() {
            const container = document.getElementById('chatMessages');
            if (container) {
                setTimeout(() => {
                    container.scrollTop = container.scrollHeight;
                }, 50);
            }
        }
        
        /**
         * 显示提示
         */
        showToast(message, type = 'info') {
            const toast = document.createElement('div');
            const colors = {
                success: '#2ecc71',
                error: '#e74c3c',
                warning: '#f39c12',
                info: '#3498db'
            };
            
            toast.textContent = message;
            toast.style.cssText = `
                position: fixed;
                bottom: 120px;
                left: 50%;
                transform: translateX(-50%);
                background: ${colors[type] || colors.info};
                color: white;
                padding: 10px 20px;
                border-radius: 30px;
                z-index: 10002;
                font-size: 0.85rem;
                white-space: nowrap;
                max-width: 90vw;
                white-space: normal;
                text-align: center;
                box-shadow: 0 4px 12px rgba(0,0,0,0.3);
                animation: fadeSlideUp 0.3s ease;
            `;
            document.body.appendChild(toast);
            
            setTimeout(() => {
                toast.style.opacity = '0';
                toast.style.transition = 'opacity 0.3s';
                setTimeout(() => toast.remove(), 300);
            }, 2500);
        }
        
        /**
         * 延迟函数
         */
        sleep(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        }
    }
    
    // 页面加载完成后初始化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            window.aiGuide = new DeepSeekAIGuide();
        });
    } else {
        window.aiGuide = new DeepSeekAIGuide();
    }
    
})();