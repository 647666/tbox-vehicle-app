// pages/nfc/nfc_management.js
const VehicleController = require('../../utils/vehicleController.js');
import nfcApi from '../../api/nfcApi.js';
import { getApiBaseUrl, getWsBaseUrl, isDevelopment } from '../../api/config.js';

Page({
    data: {
        vehicleId: '862225078009800',
        nfcList: [],
        nfcCount: 0,
        isLoading: false,
        vehicleController: null,
        isScanning: false,
        // 新增：API配置
        apiConfig: {
            baseUrl: getApiBaseUrl(),
            wsBaseUrl: getWsBaseUrl(),
            isDevelopment: isDevelopment()
        },
        // 新增：NFC添加状态管理
        isAddingNFC: false,
        addStatus: 'idle', // idle, waiting, success, error
        addMessage: '',
        // 新增：查询NFC卡号状态管理
        isQueryingNFC: false,
        queryStatus: 'idle', // idle, querying, success, error
        queryMessage: '',
        queryTimeoutTimer: null, // 查询超时定时器
        detectedNFCList: [], // 硬件检测到的NFC卡列表
        findNFCTimeout: null, // FINDNFC超时定时器
        // 新增：NFC删除状态管理
        isDeletingNFC: false,
        deleteStatus: 'idle', // idle, deleting, pending, success, error, timeout
        deleteMessage: '',
        pendingDeleteCard: null, // 等待删除响应的NFC卡
        deleteTimeoutTimer: null, // 删除超时定时器
        // 新增：滑动器状态管理
        currentSwiperIndex: 0, // 当前滑动的卡片索引
        // 新增：手动添加NFC卡片状态管理
        showAddCardModal: false, // 是否显示添加卡片弹窗
        addCardNumber: '', // 输入的卡号
        isAddingCard: false, // 是否正在添加卡片
        addCardStatus: 'idle', // idle, adding, success, error
        addCardMessage: '' // 添加卡片状态消息
    },

    onLoad(options) {
        if (options.vehicleId) {
            this.setData({
                vehicleId: options.vehicleId
            });
        }
        
        // 确保nfcApi可用
        this.nfcApi = nfcApi;
        
        // 新增：创建简化的NFC删除API
        this.createSimpleNFCApi();
        
        this.initVehicleController();
        this.loadNFCList();
        
        // 建立全局WebSocket连接和永久订阅
        this.initGlobalWebSocket();
    },

    // 新增：创建简化的NFC API
    createSimpleNFCApi() {
        const that = this; // 保存this引用
        this.simpleNfcApi = {
            // 添加NFC卡
            addNFC: async function(vehicleId, nfcId, cmdsn = '2001') {
                try {
                    console.log('➕ 简化版添加NFC卡:', {
                        vehicleId,
                        nfcId,
                        cmdsn
                    });
                    
                    // 验证NFC卡号格式
                    if (!this.validateNFCId(nfcId)) {
                        throw new Error('无效的NFC卡号格式');
                    }
                    
                    const requestData = {
                        cmdsn: cmdsn,
                        command: 'ADDNFC',
                        nfcid: [nfcId]
                    };
                    
                    console.log('📤 NFC添加请求数据:', requestData);
                    
                    // 使用wx.request直接发送请求
                    const response = await that.wxRequest({
                        url: `${that.data.apiConfig.baseUrl}/vehicles/${vehicleId}/nfc/command`,
                        method: 'POST',
                        data: requestData
                    });
                    
                    console.log('📥 NFC添加响应:', response);
                    
                    if (response.code === 200) {
                        console.log('✅ NFC添加指令发送成功！');
                        return response;
                    } else {
                        console.log('❌ NFC添加指令失败:', response.message);
                        throw new Error(response.message || 'NFC添加指令失败');
                    }
                    
                } catch (error) {
                    console.error('❌ NFC添加指令发送失败:', error);
                    throw error;
                }
            },
            
            // 删除NFC卡
            deleteNFC: async function(vehicleId, nfcId, mode = 'hardware', cmdsn = '2001') {
                try {
                    console.log('🗑️ 简化版删除NFC卡:', {
                        vehicleId,
                        nfcId,
                        mode,
                        cmdsn
                    });
                    
                    // 验证NFC卡号格式
                    if (!this.validateNFCId(nfcId)) {
                        throw new Error('无效的NFC卡号格式');
                    }
                    
                    const requestData = {
                        nfc_id: nfcId,
                        mode: mode,
                        cmdsn: cmdsn,
                        command: 'DELNFC'
                    };
                    
                    console.log('📤 NFC删除请求数据:', requestData);
                    
                    // 使用wx.request直接发送请求
                    const response = await that.wxRequest({
                        url: `${that.data.apiConfig.baseUrl}/vehicles/${vehicleId}/nfc/command`,
                        method: 'POST',
                        data: requestData
                    });
                    
                    console.log('📥 NFC删除响应:', response);
                    
                    if (response.code === 200) {
                        console.log('✅ NFC删除指令发送成功！');
                        return response;
                    } else {
                        console.log('❌ NFC删除指令失败:', response.message);
                        throw new Error(response.message || 'NFC删除指令失败');
                    }
                    
                } catch (error) {
                    console.error('❌ NFC删除指令发送失败:', error);
                    throw error;
                }
            },
            
            // 验证NFC卡号格式
            validateNFCId: function(nfcId) {
                if (!nfcId || typeof nfcId !== 'string') {
                    return false;
                }
                
                // 支持多种格式：0x开头、纯数字、带字母等
                const patterns = [
                    /^0x[0-9A-Fa-f]+$/, // 0x开头的十六进制
                    /^[0-9A-Fa-f]+$/, // 纯十六进制
                    /^[0-9]+$/, // 纯数字
                    /^[0-9A-Fa-f]{8,}$/ // 至少8位的十六进制
                ];
                
                return patterns.some(pattern => pattern.test(nfcId));
            }
        };
    },
    
    // 新增：简化的wx.request封装
    wxRequest(options) {
        return new Promise((resolve, reject) => {
            wx.request({
                url: options.url,
                method: options.method || 'GET',
                header: {
                    'Content-Type': 'application/json',
                    ...options.header
                },
                data: options.data || {},
                timeout: 10000,
                success: (res) => {
                    if (res.statusCode >= 200 && res.statusCode < 300) {
                        resolve(res.data);
                    } else {
                        const error = new Error(res.data.message || '请求失败');
                        error.code = res.statusCode;
                        error.data = res.data;
                        reject(error);
                    }
                },
                fail: (err) => {
                    reject(new Error(err.errMsg || '网络请求失败'));
                }
            });
        });
    },

    onShow() {
        this.loadNFCList();
    },

    initVehicleController() {
        // 创建VehicleController实例
        this.data.vehicleController = new VehicleController(this.data.vehicleId);
        
        // 重写connectWebSocket方法，设置消息回调，将消息转发到页面的全局WebSocket处理逻辑
        const that = this;
        
        this.data.vehicleController.connectWebSocket = function() {
            const { getWsBaseUrl } = require('../../api/config.js');
            const wsUrl = getWsBaseUrl();
            console.log('VehicleController: 使用全局WebSocket配置连接', wsUrl);
            
            // 调用connect方法，并设置onMessage回调
            this.connect(wsUrl, {
                onMessage: function(data) {
                    console.log('🔄 VehicleController收到消息，转发到页面处理:', data);
                    // 将消息转发到页面的全局WebSocket处理逻辑
                    if (that.handleGlobalWebSocketMessage) {
                        that.handleGlobalWebSocketMessage(data);
                    }
                }
            });
        };
        
        // 如果VehicleController已经连接，立即设置回调
        if (this.data.vehicleController.isConnected) {
            const that = this;
            this.data.vehicleController.callbacks.onMessage = function(data) {
                console.log('🔄 VehicleController收到消息（已连接），转发到页面处理:', data);
                if (that.handleGlobalWebSocketMessage) {
                    that.handleGlobalWebSocketMessage(data);
                }
            };
        }
    },

    async loadNFCList() {
        this.setData({ isLoading: true });
        
        try {
            // 先从本地存储加载上次查询的结果
            const storageKey = `nfc_list_${this.data.vehicleId}`;
            let cachedNFCList = [];
            try {
                const cached = wx.getStorageSync(storageKey);
                if (cached && Array.isArray(cached) && cached.length > 0) {
                    cachedNFCList = cached;
                    console.log('📦 从本地存储加载NFC卡列表:', cachedNFCList.length, '张卡');
                    
                    // 过滤掉虚拟卡号
                    const virtualCardIds = ['12345678900000', '0802d1bb600000'];
                    cachedNFCList = cachedNFCList.filter(card => !virtualCardIds.includes(card.nfc_id));
                    
                    // 恢复页面状态（当前滑动索引）
                    const stateKey = `nfc_state_${this.data.vehicleId}`;
                    let savedState = null;
                    try {
                        savedState = wx.getStorageSync(stateKey);
                        if (savedState && savedState.currentSwiperIndex !== undefined) {
                            console.log('📦 从本地存储恢复页面状态，当前索引:', savedState.currentSwiperIndex);
                        }
                    } catch (error) {
                        console.warn('⚠️ 从本地存储加载页面状态失败:', error);
                    }
                    
                    // 先显示缓存的列表和恢复的页面状态
                    this.setData({
                        nfcList: cachedNFCList || [],
                        nfcCount: cachedNFCList ? cachedNFCList.length : 0,
                        currentSwiperIndex: (savedState && savedState.currentSwiperIndex !== undefined) ? savedState.currentSwiperIndex : 0
                    });
                }
            } catch (error) {
                console.warn('⚠️ 从本地存储加载NFC列表失败:', error);
            }
            
            // 如果本地存储有查询结果，优先保留，不自动从服务器覆盖
            // 只有在本地存储为空时，才从服务器加载
            if (cachedNFCList.length === 0) {
                console.log('📦 本地存储为空，从服务器加载NFC列表...');
                
                // 从服务器加载最新列表
            const result = await this.nfcApi.getNFCList(this.data.vehicleId);
            
            if (result.code === 200) {
                // 获取服务器返回的NFC列表
                const serverNFCList = result.data || [];
                
                            // 获取当前本地列表中的用户找到的卡片（source为'found'的卡片）
            const currentList = this.data.nfcList || [];
            const userFoundCards = currentList.filter(card => card.source === 'found');
            
            // 合并服务器列表和用户找到的卡片
            const mergedList = [...serverNFCList, ...userFoundCards];
            
                // 重新排序并分配编号
                const processedList = this.reorderNFCCards(mergedList);
                    
                    // 过滤掉虚拟卡号
                    const virtualCardIds = ['12345678900000', '0802d1bb600000'];
                    const filteredList = processedList.filter(card => !virtualCardIds.includes(card.nfc_id));
                
                console.log('📊 NFC列表处理结果:');
            console.log('  - 服务器卡片数量:', serverNFCList.length);
            console.log('  - 用户找到卡片数量:', userFoundCards.length);
                    console.log('  - 处理后总数量:', filteredList.length);
                    console.log('  - 重新排序后的卡片:', filteredList.map(card => `${card.name || card.nfc_id} -> 卡${card.cardNumber}`));
                    
                    // 恢复页面状态（如果之前有保存）
                    const stateKey = `nfc_state_${this.data.vehicleId}`;
                    let savedState = null;
                    try {
                        savedState = wx.getStorageSync(stateKey);
                        if (savedState && savedState.currentSwiperIndex !== undefined) {
                            console.log('📦 从本地存储恢复页面状态，当前索引:', savedState.currentSwiperIndex);
                        }
                    } catch (error) {
                        console.warn('⚠️ 从本地存储加载页面状态失败:', error);
                    }
                    
                    // 确保索引不超过列表长度
                    const maxIndex = Math.max(0, filteredList.length - 1);
                    const restoredIndex = savedState?.currentSwiperIndex || 0;
                    const validIndex = Math.min(restoredIndex, maxIndex);
                
                this.setData({
                        nfcList: filteredList || [],
                        nfcCount: filteredList ? filteredList.length : 0,
                        currentSwiperIndex: validIndex || 0
                    });
                    
                    // 保存到本地存储（包括页面状态）
                    try {
                        const stateKey = `nfc_state_${this.data.vehicleId}`;
                        wx.setStorageSync(storageKey, filteredList);
                        // 同时保存页面状态（使用恢复后的有效索引）
                        wx.setStorageSync(stateKey, {
                            currentSwiperIndex: validIndex,
                            timestamp: Date.now()
                        });
                        console.log('💾 NFC卡列表和页面状态已更新到本地存储，当前索引:', validIndex);
                    } catch (error) {
                        console.error('❌ 保存NFC卡列表到本地存储失败:', error);
                    }
            } else {
                wx.showToast({
                    title: '加载NFC列表失败',
                    icon: 'error'
                });
                }
            } else {
                console.log('✅ 保留本地存储的查询结果，不自动从服务器覆盖');
                console.log('💡 如需刷新，请手动触发刷新操作');
            }
        } catch (error) {
            console.error('加载NFC列表失败:', error);
            wx.showToast({
                title: '网络错误',
                icon: 'error'
            });
        } finally {
            this.setData({ isLoading: false });
        }
    },

    // 新增：重新排序NFC卡片并分配编号
    reorderNFCCards(nfcList) {
        if (!nfcList || nfcList.length === 0) {
            return [];
        }
        
        // 按添加时间或ID排序，确保顺序一致
        const sortedList = nfcList.sort((a, b) => {
            // 优先按添加时间排序
            if (a.add_time && b.add_time) {
                return new Date(a.add_time) - new Date(b.add_time);
            }
            // 其次按ID排序
            if (a.id && b.id) {
                return a.id - b.id;
            }
            // 最后按NFC ID排序
            return (a.nfc_id || '').localeCompare(b.nfc_id || '');
        });
        
        // 重新分配编号（1、2、3、4、5...）
        const processedList = sortedList.map((card, index) => {
            const cardNumber = index + 1;
            
            // 更新卡片名称，确保显示正确的编号
            let cardName = card.name;
            if (!cardName || !cardName.includes('NFC卡')) {
                cardName = `NFC卡${cardNumber}`;
            } else {
                // 如果名称已存在，更新编号部分
                cardName = cardName.replace(/NFC卡\d+/, `NFC卡${cardNumber}`);
            }
            
            return {
                ...card,
                cardNumber: cardNumber,
                name: cardName,
                displayName: `NFC卡${cardNumber}` // 用于显示的标准化名称
            };
        });
        
        console.log('🔄 NFC卡片重新排序完成:');
        processedList.forEach((card, index) => {
            console.log(`  ${index + 1}. ${card.displayName} (ID: ${card.nfc_id})`);
        });
        
        return processedList;
    },

    // 新增：添加NFC卡片后的处理
    handleNFCAddSuccess(newCard) {
        console.log('✅ NFC卡片添加成功，开始重新排序...');
        
        // 将新卡片添加到当前列表
        const currentList = this.data.nfcList || [];
        const updatedList = [...currentList, {
            ...newCard,
            source: 'added', // 标记为新添加的卡片
            add_time: new Date().toISOString()
        }];
        
        // 重新排序并分配编号
        const reorderedList = this.reorderNFCCards(updatedList);
        
        this.setData({
            nfcList: reorderedList,
            nfcCount: reorderedList.length,
            addCardStatus: 'success',
            addCardMessage: `NFC卡片添加成功！当前共${reorderedList.length}张卡片`,
            isAddingCard: false
        });
        
        console.log('🔄 NFC列表更新完成，当前卡片数量:', reorderedList.length);
        
        // 显示成功提示
        wx.showToast({
            title: `添加成功 (${reorderedList.length}张)`,
            icon: 'success',
            duration: 2000
        });
    },

    // 新增：删除NFC卡片后的处理
    handleNFCDeleteSuccess(deletedCard) {
        console.log('✅ NFC卡片删除成功，开始重新排序...');
        
        // 从当前列表中移除被删除的卡片
        const currentList = this.data.nfcList || [];
        const updatedList = currentList.filter(card => card.id !== deletedCard.id && card.nfc_id !== deletedCard.nfc_id);
        
        // 重新排序并分配编号
        const reorderedList = this.reorderNFCCards(updatedList);
        
        this.setData({
            nfcList: reorderedList,
            nfcCount: reorderedList.length,
            isDeletingNFC: false,
            deleteStatus: 'success',
            deleteMessage: `NFC卡片删除成功！当前共${reorderedList.length}张卡片`,
            pendingDeleteCard: null
        });
        
        console.log('🔄 NFC列表更新完成，当前卡片数量:', reorderedList.length);
        
        // 显示成功提示
        wx.showToast({
            title: `删除成功 (${reorderedList.length}张)`,
            icon: 'success',
            duration: 2000
        });
    },

    // 新增：开始NFC寻找流程
    async findNFC() {
        try {
            console.log('🚀 开始NFC寻找流程...');
            
            // 清理之前的超时定时器
            if (this.findTimeout) {
                clearTimeout(this.findTimeout);
                console.log('🧹 清理之前的寻找超时定时器');
            }
            
            this.setData({
                isAddingNFC: true,
                addStatus: 'waiting',
                addMessage: '正在发送寻找指令...'
            });

            // 新增：为FINDNFC命令建立订阅（使用与开锁相同的订阅方式）
            if (this.data.vehicleController) {
                try {
                    console.log('🔧 为FINDNFC命令建立订阅...');
                    const subscribeMessage = {
                        type: 'subscribe_response',
                        commandId: 'FINDNFC', // 开锁使用的是commandId
                        vehicleId: this.data.vehicleController.vehicleId, // 开锁使用的是vehicleId
                        command_id: 'FINDNFC' // 保留原始命令ID用于匹配响应
                    };
                    
                    console.log('📤 发送FINDNFC订阅消息:', subscribeMessage);
                    this.data.vehicleController.safeSendMessage(subscribeMessage);
                    
                    // 等待订阅确认
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    console.log('✅ FINDNFC命令订阅建立成功');
                } catch (error) {
                    console.log('⚠️ FINDNFC命令订阅失败，继续执行:', error.message);
                }
            }

            // 步骤1: 发送NFC寻找指令到硬件服务器
            const response = await this.nfcApi.findNFC(this.data.vehicleId);
            
            if (response.code === 200) {
                console.log('✅ NFC寻找指令发送成功:', response.data);
                
                this.setData({
                    addStatus: 'waiting',
                    addMessage: '正在寻找附近的NFC卡...'
                });

                wx.showToast({
                    title: '正在寻找NFC卡',
                    icon: 'none',
                    duration: 3000
                });

                // 等待WebSocket接收硬件设备响应
                console.log('⏳ 等待NFC卡寻找结果...');
                
                // 设置超时机制：15秒后如果没有检测到NFC卡，提示超时
                const that = this;
                const findTimeout = setTimeout(function() {
                    console.warn('⚠️ FINDNFC超时，15秒内未检测到NFC卡');
                    if (that.data.isAddingNFC && that.data.addStatus === 'waiting') {
                        that.setData({
                            isAddingNFC: false,
                            addStatus: 'error',
                            addMessage: '检测超时，请重试'
                        });
                        wx.showToast({
                            title: '检测超时，请重试',
                            icon: 'none',
                            duration: 3000
                        });
                    }
                }, 15000); // 15秒超时
                
                // 保存超时定时器，以便在检测成功时清除
                this.data.findNFCTimeout = findTimeout;
                
            } else {
                throw new Error(response.message || '发送指令失败');
            }
            
        } catch (error) {
            console.error('❌ NFC寻找流程失败:', error);
            
            this.setData({
                isAddingNFC: false,
                addStatus: 'error',
                addMessage: '寻找失败: ' + error.message
            });

            wx.showToast({
                title: '寻找失败: ' + error.message,
                icon: 'error'
            });
        }
    },

    // 修改：扫描NFC卡（兼容旧版本）
    async scanNFCCard() {
        console.log('📱 开始扫描NFC卡（兼容模式）...');
        
        try {
            // 设置扫描状态
            this.setData({ 
                isScanning: true,
                addStatus: 'waiting',
                addMessage: '正在扫描NFC卡...'
            });
            
            // 生成有效的NFC ID（模拟）
            const nfcId = '0x' + Date.now().toString(16).toUpperCase() + Math.random().toString(16).substr(2, 4).toUpperCase();
            
            console.log('🔧 生成的NFC ID:', nfcId);
            
            // 验证NFC ID格式
            if (!this.nfcApi.validateNFCId(nfcId)) {
                throw new Error('NFC ID格式不正确');
            }
            
            // 使用兼容方法添加NFC卡
            const result = await this.nfcApi.sendAddNFCCommand(this.data.vehicleId, [nfcId]);
            
            console.log('📥 API响应:', result);
            
            if (result.code === 200) {
                this.setData({
                    addStatus: 'success',
                    addMessage: 'NFC卡添加成功'
                });
                
                wx.showToast({
                    title: '添加成功',
                    icon: 'success'
                });
                
                // 重新加载NFC列表
                setTimeout(() => {
                    this.loadNFCList();
                }, 1000);
            } else {
                throw new Error(result.message || '添加失败');
            }
        } catch (error) {
            console.error('扫描NFC卡失败:', error);
            
            this.setData({
                addStatus: 'error',
                addMessage: '扫描失败: ' + error.message
            });
            
            wx.showToast({
                title: error.message || '扫描失败',
                icon: 'none'
            });
        } finally {
            // 结束扫描状态
            this.setData({ 
                isScanning: false,
                isAddingNFC: false
            });
        }
    },

    // 新增：查询NFC卡号
    async queryNFCCards() {
        try {
            console.log('🔍 开始查询NFC卡号...');
            
            // 检查是否正在查询
            if (this.data.isQueryingNFC) {
                wx.showToast({
                    title: '正在查询中，请稍候',
                    icon: 'none'
                });
                return;
            }
            
            // 清除之前的超时定时器（如果存在）
            if (this.data.queryTimeoutTimer) {
                clearTimeout(this.data.queryTimeoutTimer);
                this.data.queryTimeoutTimer = null;
            }
            
            this.setData({
                isQueryingNFC: true,
                // 不显示查询状态，静默查询
                // queryStatus: 'querying',
                // queryMessage: '正在查询硬件NFC卡...'
            });

            // 不显示加载弹窗，静默查询
            // wx.showLoading({
            //     title: '查询中...',
            //     mask: true
            // });

            // 新增：为QUENFC命令建立订阅（使用全局WebSocket，不使用VehicleController）
            // 因为VehicleController的WebSocket消息可能不会被正确转发
            // 直接使用全局WebSocket发送订阅消息
            if (this.globalSocket && this.globalSocket.readyState === 1) {
                try {
                    console.log('🔧 为QUENFC命令建立订阅（使用全局WebSocket）...');
                    const subscribeMessage = {
                        type: 'subscribe_response',
                        commandId: 'QUENFC',
                        vehicleId: this.data.vehicleId,
                        command_id: 'QUENFC'
                    };
                    
                    console.log('📤 发送QUENFC订阅消息:', subscribeMessage);
                    this.globalSocket.send({
                        data: JSON.stringify(subscribeMessage),
                        success: () => {
                            console.log('✅ QUENFC订阅消息发送成功');
                        },
                        fail: (err) => {
                            console.error('❌ QUENFC订阅消息发送失败:', err);
                        }
                    });
                    
                    // 等待订阅确认
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    console.log('✅ QUENFC命令订阅建立成功');
                } catch (error) {
                    console.log('⚠️ QUENFC命令订阅失败，继续执行:', error.message);
                }
            } else {
                console.warn('⚠️ 全局WebSocket未连接，跳过订阅');
            }

            // 发送查询NFC卡号指令
            const response = await this.nfcApi.queryNFCCards(this.data.vehicleId);
            
            if (response.code === 200) {
                console.log('✅ 查询NFC卡号指令发送成功:', response.data);
                
                // 确保VehicleController的消息回调已设置（如果VehicleController已连接）
                const that = this;
                if (this.data.vehicleController && this.data.vehicleController.isConnected) {
                    this.data.vehicleController.callbacks.onMessage = function(data) {
                        console.log('🔄 VehicleController收到消息（查询时设置），转发到页面处理:', data);
                        if (that.handleGlobalWebSocketMessage) {
                            that.handleGlobalWebSocketMessage(data);
                        }
                    };
                }

                // 等待WebSocket接收硬件设备响应
                console.log('⏳ 等待硬件返回NFC卡信息...');
                
                // 设置超时机制：5秒后如果没有收到响应，自动恢复按钮状态
                this.data.queryTimeoutTimer = setTimeout(function() {
                    console.warn('⚠️ 查询NFC超时，自动恢复按钮状态');
                    that.setData({
                        isQueryingNFC: false,
                        queryStatus: 'idle',
                        queryMessage: ''
                    });
                    that.data.queryTimeoutTimer = null;
                }, 5000); // 5秒超时
                
            } else {
                throw new Error(response.message || '查询指令发送失败');
            }
            
        } catch (error) {
            console.error('❌ 查询NFC卡号失败:', error);
            
            // 清除超时定时器
            if (this.data.queryTimeoutTimer) {
                clearTimeout(this.data.queryTimeoutTimer);
                this.data.queryTimeoutTimer = null;
            }
            
            // 不再需要hideLoading，因为已经移除了showLoading
            // wx.hideLoading();
            
            this.setData({
                isQueryingNFC: false,
                queryStatus: 'idle', // 恢复为空闲状态，隐藏进度条
                queryMessage: ''
            });

            wx.showToast({
                title: '查询失败: ' + error.message,
                icon: 'error'
            });
        }
    },

    // 新增：处理NFC查询响应
    handleNFCQueryResponse(responseData) {
        console.log('📥 处理NFC查询响应:', responseData);
        
        // 确保按钮状态已恢复（防止验证失败时按钮仍显示"查询中"）
        this.setData({
            isQueryingNFC: false,
            queryStatus: 'idle',
            queryMessage: ''
        });
        
        // 新增：响应验证
        const isValidResponse = this.validateNFCQueryResponse(responseData);
        
        if (!isValidResponse) {
            console.log('❌ NFC查询响应验证失败，跳过处理');
            // 按钮状态已在上面恢复，这里直接返回
            return;
        }
        
        const result = responseData.result;
        
        if (result === 'success') {
            // 从硬件响应中提取NFC卡数据
            let nfcCards = [];
            
            // 尝试多种数据格式
            if (responseData.nfcCards && Array.isArray(responseData.nfcCards)) {
                nfcCards = responseData.nfcCards;
            } else if (responseData.nfc_cards && Array.isArray(responseData.nfc_cards)) {
                nfcCards = responseData.nfc_cards;
            } else if (responseData.hardwareData && responseData.hardwareData.nfcid) {
                nfcCards = responseData.hardwareData.nfcid;
            } else if (responseData.nfcid && Array.isArray(responseData.nfcid)) {
                nfcCards = responseData.nfcid;
            }
            
            console.log('✅ NFC卡查询成功:', nfcCards);
            console.log('📋 查询到的原始卡号数组:', nfcCards);
            
            if (nfcCards.length > 0) {
                // 将查询到的NFC卡转换为标准格式
                const formattedCards = this.formatNFCardsForDisplay(nfcCards);
                console.log('📋 格式化后的卡片:', formattedCards.map(c => ({ nfc_id: c.nfc_id, name: c.name })));
                
                // ✅ 直接使用查询到的卡片，不合并现有卡片
                // 查询结果应该完全替换页面显示，确保与硬件查询结果一致
                const virtualCardIds = ['12345678900000', '0802d1bb600000'];
                
                // 过滤掉虚拟卡号，只保留真实卡号
                const realQueryCards = formattedCards.filter(card => {
                    const isVirtual = virtualCardIds.includes(card.nfc_id);
                    if (isVirtual) {
                        console.log('🗑️ 跳过虚拟卡号:', card.nfc_id);
                    }
                    return !isVirtual;
                });
                
                console.log('📋 查询到的真实卡片（过滤虚拟卡后）:', realQueryCards.map(card => card.nfc_id));
                console.log('📊 查询结果统计: 查询到', nfcCards.length, '张卡，过滤后', realQueryCards.length, '张真实卡');
                
                // 直接使用查询到的卡片作为最终列表
                const updatedCards = realQueryCards;
                
                // 重新处理所有卡片的编号，确保编号与名称一致
                const processedCards = updatedCards.map((card, index) => {
                    // 从NFC卡名称中提取数字
                    let cardNumber = index + 1; // 默认编号
                    
                    if (card.name) {
                        // 尝试从名称中提取数字，如"NFC卡4"提取出4
                        const match = card.name.match(/NFC卡(\d+)/);
                        if (match) {
                            cardNumber = parseInt(match[1]);
                        }
                    }
                    
                    return {
                        ...card,
                        cardNumber: cardNumber
                    };
                });
                
                // 按卡片编号从小到大排序，确保右滑时数字增大
                const sortedCards = processedCards.sort((a, b) => a.cardNumber - b.cardNumber);
                
                this.setData({
                    isQueryingNFC: false,
                    queryStatus: 'idle', // 恢复为空闲状态，隐藏进度条
                    queryMessage: '',
                    detectedNFCList: nfcCards || [],
                    // 将查询到的卡追加到显示列表中
                    nfcList: sortedCards || [],
                    nfcCount: sortedCards ? sortedCards.length : 0,
                    currentSwiperIndex: this.data.currentSwiperIndex || 0 // 确保索引始终有效
                });
                
                // 保存到本地存储，以便下次进入页面时自动恢复
                try {
                    const storageKey = `nfc_list_${this.data.vehicleId}`;
                    const stateKey = `nfc_state_${this.data.vehicleId}`;
                    wx.setStorageSync(storageKey, sortedCards);
                    // 同时保存页面状态（当前滑动索引）
                    wx.setStorageSync(stateKey, {
                        currentSwiperIndex: this.data.currentSwiperIndex || 0,
                        timestamp: Date.now()
                    });
                    console.log('💾 NFC卡列表和页面状态已保存到本地存储');
                } catch (error) {
                    console.error('❌ 保存NFC卡列表到本地存储失败:', error);
                }

                // 显示成功提示（使用Toast而不是Modal）
                if (realQueryCards.length > 0) {
                    // 显示查询到的卡号
                    const cardIds = realQueryCards.map(card => card.nfc_id).join('、');
                    wx.showToast({
                        title: `查询成功，发现${realQueryCards.length}张卡：${cardIds}`,
                        icon: 'success',
                        duration: 4000
                    });
                } else {
                    wx.showToast({
                        title: '查询成功，没有查找到NFC卡',
                        icon: 'success',
                        duration: 2000
                    });
                }
                
                // ✅ 查询成功后，页面显示与查询结果完全一致
                // 后端已经自动将查询到的NFC卡同步到数据库，但前端显示查询到的真实结果
                // 用户可以通过手动刷新来获取数据库中的最新数据
                console.log('✅ NFC卡查询结果已更新到界面:', {
                    查询到的卡数: realQueryCards.length,
                    卡片列表: realQueryCards.map(c => c.nfc_id)
                });
                console.log('💾 查询结果已保存到本地存储，下次进入页面时会自动恢复');
                
                // 🔍 验证：查询到的NFC卡应该已经同步到数据库
                // 延迟3秒后，从数据库加载一次列表，验证同步是否成功
                console.log('⏳ 等待3秒后验证数据库同步状态...');
                setTimeout(async () => {
                    try {
                        console.log('🔍 验证：从数据库加载NFC列表，检查查询到的卡是否已同步...');
                        const dbResult = await this.nfcApi.getNFCList(this.data.vehicleId);
                        if (dbResult.code === 200) {
                            const dbCards = dbResult.data || [];
                            const dbNfcIds = dbCards.map(c => c.nfc_id || c.nfcId).filter(Boolean);
                            const queryNfcIds = nfcCards.filter(Boolean);
                            
                            console.log('📊 数据库同步验证结果:');
                            console.log('  - 查询到的卡号:', queryNfcIds);
                            console.log('  - 数据库中的卡号:', dbNfcIds);
                            
                            const missingCards = queryNfcIds.filter(id => !dbNfcIds.includes(id));
                            if (missingCards.length > 0) {
                                console.warn('⚠️ 以下NFC卡可能未同步到数据库:', missingCards);
                                console.warn('💡 建议：检查后端QUENFC响应处理逻辑，确保所有查询到的卡都保存到数据库');
                                wx.showToast({
                                    title: `有${missingCards.length}张卡未同步到数据库`,
                                    icon: 'none',
                                    duration: 3000
                                });
                            } else {
                                console.log('✅ 所有查询到的NFC卡都已同步到数据库');
                            }
                        }
                    } catch (error) {
                        console.error('❌ 验证数据库同步状态失败:', error);
                    }
                }, 3000); // 延迟3秒，确保后端有足够时间同步
                
            } else {
                this.setData({
                    isQueryingNFC: false,
                    queryStatus: 'idle', // 恢复为空闲状态，隐藏进度条
                    queryMessage: '',
                    detectedNFCList: []
                });

                wx.showToast({
                    title: '查询成功，没有查找到新卡',
                    icon: 'success',
                    duration: 2000
                });
            }
            
        } else {
            console.log('❌ NFC卡查询失败');
            
            this.setData({
                isQueryingNFC: false,
                queryStatus: 'idle', // 恢复为空闲状态，隐藏进度条
                queryMessage: '',
            });

            wx.showToast({
                title: '查询失败',
                icon: 'error'
            });
        }
    },
    
    // 新增：验证NFC查询响应
    validateNFCQueryResponse(responseData) {
        // 检查是否有明确的失败标志
        const failureIndicators = [
            responseData.success === false,
            responseData.message?.includes('失败'),
            responseData.message?.includes('error'),
            responseData.message?.includes('failed'),
            responseData.result === 'failed',
            responseData.status === 'failed'
        ];
        
        if (failureIndicators.some(indicator => indicator)) {
            console.log('❌ 检测到失败标志，跳过处理');
            return false;
        }
        
        // 检查是否有成功标志和数据
        const successIndicators = [
            responseData.success === true,
            responseData.result === 'success',
            responseData.status === 'success',
            responseData.hardwareData?.result === 'success'
        ];
        
        const hasData = responseData.nfcCards || responseData.nfc_cards || 
                       responseData.hardwareData?.nfcid || responseData.nfcid;
        
        if (successIndicators.some(indicator => indicator) && hasData) {
            console.log('✅ 响应验证通过');
            return true;
        }
        
        console.log('⚠️ 响应验证失败：缺少成功标志或数据');
        return false;
    },

    // 新增：格式化NFC卡数据用于显示
    formatNFCardsForDisplay(nfcCards) {
        console.log('🔄 格式化NFC卡数据，原始数据:', nfcCards);
        const formatted = nfcCards.map((card, index) => {
            const cardId = typeof card === 'string' ? card : (card.nfc_id || card.nfcId || card.id || '');
            const cardNumber = index + 1; // 新发现的卡片按顺序编号
            const formattedCard = {
                id: `hardware_${index}_${Date.now()}`, // 生成唯一ID
                nfc_id: cardId,
                nfcId: cardId,
                name: `NFC卡${cardNumber}`, // 默认名称
                cardNumber: cardNumber, // 添加卡片编号
                permission: 'read', // 默认权限
                createTime: new Date().toLocaleString('zh-CN'),
                source: 'hardware', // 标记来源为硬件查询
                isNew: true // 标记为新发现的卡
            };
            console.log(`  - 格式化卡片 ${index + 1}:`, formattedCard);
            return formattedCard;
        });
        console.log('✅ 格式化完成，共', formatted.length, '张卡');
        return formatted;
    },

    // 新增：显示NFC查询结果（已废弃，现在直接显示在界面上）
    showNFCQueryResult(nfcCards) {
        console.log('📋 NFC查询结果（已废弃，现在直接显示在界面上）:', nfcCards);
        // 此方法已废弃，查询结果现在直接显示在界面列表中
    },

    // 新增：重命名NFC卡
    renameNFCCard(e) {
        const cardId = e.currentTarget.dataset.id;
        const card = this.data.nfcList.find(item => item.id === cardId);
        
        if (!card) {
            wx.showToast({
                title: 'NFC卡不存在',
                icon: 'error'
            });
            return;
        }
        
        wx.showModal({
            title: '重命名NFC卡',
            content: '请输入新的名称',
            editable: true,
            placeholderText: card.name || 'NFC卡',
            success: (res) => {
                if (res.confirm && res.content) {
                    const newName = res.content.trim();
                    if (newName) {
                        this.updateNFCCard(cardId, { name: newName });
                    }
                }
            }
        });
    },

    // 新增：更新NFC卡信息
    updateNFCCard(cardId, updates) {
        const nfcList = [...this.data.nfcList];
        const cardIndex = nfcList.findIndex(item => item.id === cardId);
        
        if (cardIndex !== -1) {
            // 如果更新了名称，移除"新发现"标记
            const updatedCard = { ...nfcList[cardIndex], ...updates };
            if (updates.name && updatedCard.isNew) {
                updatedCard.isNew = false;
            }
            
            nfcList[cardIndex] = updatedCard;
            
            this.setData({
                nfcList: nfcList
            });
            
            wx.showToast({
                title: '更新成功',
                icon: 'success'
            });
        }
    },

    // 新增：删除NFC卡
    deleteNFCCard(e) {
        const cardId = e.currentTarget.dataset.id;
        const card = this.data.nfcList.find(item => item.id === cardId);
        
        if (!card) {
            wx.showToast({
                title: 'NFC卡不存在',
                icon: 'error'
            });
            return;
        }
        
        wx.showModal({
            title: '删除NFC卡',
            content: `确定要删除NFC卡 "${card.name || card.nfc_id}" 吗？\n\n删除后将无法恢复。`,
            confirmText: '删除',
            confirmColor: '#ff4444',
            success: (res) => {
                if (res.confirm) {
                    this.performNFCCardDelete(card);
                }
            }
        });
    },

    // 新增：执行NFC卡删除
    async performNFCCardDelete(card) {
        try {
            console.log('🗑️ 开始删除NFC卡:', card);
            
            // 设置删除状态
            this.setData({
                isDeletingNFC: true,
                deleteStatus: 'deleting',
                deleteMessage: '正在删除NFC卡...'
            });
            
            // 获取车辆ID
            const vehicleId = this.data.vehicleId || '862225078009800';
            
            // 新增：为DELNFC命令建立订阅（仿照FINDNFC的逻辑）
            if (this.data.vehicleController) {
                try {
                    console.log('🔧 为DELNFC命令建立订阅...');
                    const subscribeMessage = {
                        type: 'subscribe_response',
                        commandId: 'DELNFC', // 使用commandId
                        vehicleId: this.data.vehicleController.vehicleId, // 使用vehicleId
                        command_id: 'DELNFC' // 保留原始命令ID用于匹配响应
                    };
                    
                    console.log('📤 发送DELNFC订阅消息:', subscribeMessage);
                    this.data.vehicleController.safeSendMessage(subscribeMessage);
                    
                    // 等待订阅确认
                    await new Promise(resolve => setTimeout(resolve, 1000));
                    console.log('✅ DELNFC命令订阅建立成功');
                } catch (error) {
                    console.log('⚠️ DELNFC命令订阅失败，继续执行:', error.message);
                }
            }
            
            // 使用标准的nfcApi（通过request.js，会自动处理API路径）
            // 确保使用正确的nfc_id格式
            const nfcId = card.nfc_id || card.nfcId || card.id;
            console.log('🗑️ 准备删除NFC卡:', {
                vehicleId,
                nfcId,
                cardData: card,
                cardNfcId: card.nfc_id,
                cardNfcIdAlt: card.nfcId,
                cardId: card.id
            });
            
            const response = await this.nfcApi.deleteNFC(vehicleId, nfcId, 'hardware', '2001');
            
            console.log('📥 NFC删除响应:', response);
            
            if (response.code === 200) {
                // 删除指令发送成功，等待硬件响应
                this.setData({
                    deleteStatus: 'pending',
                    deleteMessage: '删除指令已发送，等待硬件确认...',
                    pendingDeleteCard: card
                });
                
                wx.showToast({
                    title: '删除指令已发送',
                    icon: 'success'
                });
                
                // 设置超时检查
                this.setDeleteTimeout(card.id);
                
            } else {
                throw new Error(response.message || '删除请求失败');
            }
            
        } catch (error) {
            console.error('❌ NFC删除失败:', error);
            
            // 检查是否是404错误（接口不存在）
            let errorMessage = error.message || '删除失败，请重试';
            if (error.code === 404 || errorMessage.includes('404') || errorMessage.includes('不存在')) {
                errorMessage = '删除接口不存在（404），请联系管理员检查后端接口';
            } else if (errorMessage.includes('网络') || errorMessage.includes('请求失败')) {
                errorMessage = '网络请求失败，请检查网络连接';
            }
            
            this.setData({
                isDeletingNFC: false,
                deleteStatus: 'error',
                deleteMessage: errorMessage
            });
            
            wx.showToast({
                title: errorMessage,
                icon: 'error',
                duration: 3000
            });
        }
    },

    // 新增：设置删除超时
    setDeleteTimeout(cardId) {
        // 清除之前的超时定时器（如果存在）
        if (this.data.deleteTimeoutTimer) {
            clearTimeout(this.data.deleteTimeoutTimer);
        }
        
        // 设置新的超时定时器
        const timeoutTimer = setTimeout(() => {
            // 检查是否还在等待删除响应
            if (this.data.deleteStatus === 'pending' && this.data.pendingDeleteCard?.id === cardId) {
                console.log('⏰ NFC删除超时');
                
                this.setData({
                    isDeletingNFC: false,
                    deleteStatus: 'timeout',
                    deleteMessage: '删除操作超时，请重试',
                    pendingDeleteCard: null,
                    deleteTimeoutTimer: null
                });
                
                wx.showToast({
                    title: '删除超时',
                    icon: 'error'
                });
            }
        }, 30000); // 30秒超时
        
        // 保存超时定时器ID
        this.data.deleteTimeoutTimer = timeoutTimer;
    },

    // 新增：处理NFC删除响应
    handleNFCDeleteResponse(responseData) {
        console.log('📥 处理NFC删除响应:', responseData);
        
        // 验证响应
        const isValidResponse = this.validateNFCDeleteResponse(responseData);
        
        if (!isValidResponse) {
            console.log('❌ NFC删除响应验证失败，跳过处理');
            return;
        }
        
        const result = responseData.result;
        
        if (result === 'success') {
            console.log('✅ NFC卡删除成功');
            
            // 从列表中移除NFC卡并重新排序
            const pendingCard = this.data.pendingDeleteCard;
            if (pendingCard) {
                // 使用新的删除成功处理方法
                this.handleNFCDeleteSuccess(pendingCard);
                console.log('✅ NFC卡已从界面移除并重新排序:', pendingCard.nfc_id);
            }
            
        } else {
            console.log('❌ NFC卡删除失败');
            
            this.setData({
                isDeletingNFC: false,
                deleteStatus: 'error',
                deleteMessage: '删除失败: ' + (responseData.message || '未知错误'),
                pendingDeleteCard: null
            });
            
            wx.showToast({
                title: '删除失败',
                icon: 'error'
            });
        }
    },
    
    // 新增：验证NFC删除响应
    validateNFCDeleteResponse(responseData) {
        // 检查是否有明确的失败标志
        const failureIndicators = [
            responseData.success === false,
            responseData.message?.includes('失败'),
            responseData.message?.includes('error'),
            responseData.message?.includes('failed'),
            responseData.result === 'failed',
            responseData.status === 'failed'
        ];
        
        if (failureIndicators.some(indicator => indicator)) {
            console.log('❌ 检测到删除失败标志，跳过处理');
            return false;
        }
        
        // 检查是否有成功标志
        const successIndicators = [
            responseData.success === true,
            responseData.result === 'success',
            responseData.status === 'success',
            responseData.hardwareData?.result === 'success'
        ];
        
        if (successIndicators.some(indicator => indicator)) {
            console.log('✅ 删除响应验证通过');
            return true;
        }
        
        console.log('⚠️ 删除响应验证失败：缺少成功标志');
        return false;
    },

    // 新增：切换NFC卡权限
    toggleNFCPermission(e) {
        const cardId = e.currentTarget.dataset.id;
        const card = this.data.nfcList.find(item => item.id === cardId);
        
        if (!card) {
            wx.showToast({
                title: 'NFC卡不存在',
                icon: 'error'
            });
            return;
        }
        
        const newPermission = card.permission === 'read' ? 'write' : 'read';
        this.updateNFCCard(cardId, { permission: newPermission });
    },

    // 新增：显示NFC卡详情
    showNFCCardDetail(e) {
        const cardId = e.currentTarget.dataset.id;
        const card = this.data.nfcList.find(item => item.id === cardId);
        
        if (!card) {
            wx.showToast({
                title: 'NFC卡不存在',
                icon: 'error'
            });
            return;
        }
        
        let content = `卡号: ${card.nfc_id}\n`;
        content += `名称: ${card.name || '未命名'}\n`;
        content += `权限: ${card.permission === 'read' ? '只读' : '读写'}\n`;
        content += `创建时间: ${card.createTime}\n`;
        content += `来源: ${card.source === 'hardware' ? '硬件查询' : '手动添加'}`;
        
        wx.showModal({
            title: 'NFC卡详情',
            content: content,
            showCancel: false,
            confirmText: '知道了'
        });
    },

    // 新增：处理NFC添加响应
    handleNFCFindResponse(responseData) {
        console.log('📥 处理NFC寻找响应:', responseData);
        
        const result = responseData.result;
        
        if (result === 'success') {
            // 尝试多种方式获取NFC卡号
            let nfcId = null;
            
            // 检查多种可能的字段
            if (responseData.nfcid) {
                nfcId = responseData.nfcid;
            } else if (responseData.nfc_id) {
                nfcId = responseData.nfc_id;
            } else if (responseData.hardwareData && responseData.hardwareData.nfcid) {
                nfcId = responseData.hardwareData.nfcid;
            } else if (responseData.nfcCards && responseData.nfcCards.length > 0) {
                // 处理数组格式的NFC卡号
                const firstCard = responseData.nfcCards[0];
                if (Array.isArray(firstCard)) {
                    // 如果是嵌套数组，取第一个元素
                    nfcId = firstCard[0];
                } else {
                    nfcId = firstCard;
                }
                
                // 进一步处理可能的字符串数组格式
                if (Array.isArray(nfcId)) {
                    nfcId = nfcId[0];
                }
            }
            
            // 检查是否是有效的NFC卡号（不是等待状态）
            if (nfcId && typeof nfcId === 'string' && nfcId !== 'WAITING_FOR_NFC' && nfcId.length > 8) {
                console.log('✅ 获取到有效NFC卡号:', nfcId);
            } else {
                console.log('⚠️ 未获取到有效NFC卡号，可能是等待状态:', nfcId);
                console.log('📊 原始nfcCards数据:', responseData.nfcCards);
                nfcId = null;
            }
            
            if (nfcId) {
                // 找到了有效的NFC卡号 - 寻找成功
                console.log('✅ NFC卡寻找成功:', nfcId);
                
                // 检查是否有错误
                if (responseData.error) {
                    console.warn('⚠️ NFC寻找警告:', responseData.error);
                    
                    this.setData({
                        addStatus: 'error',
                        addMessage: responseData.error
                    });
                    
                    wx.showToast({
                        title: responseData.error,
                        icon: 'none',
                        duration: 3000
                    });
                } else {
                    // 寻找成功
                    this.setData({
                        addStatus: 'success',
                        addMessage: `NFC卡寻找成功: ${nfcId}`
                    });
                    
                    // 显示成功Toast提示
                    wx.showToast({
                        title: `NFC卡寻找成功: ${nfcId}`,
                        icon: 'success',
                        duration: 3000
                    });
                    
                    console.log('🎉 显示寻找成功Toast:', `NFC卡寻找成功: ${nfcId}`);
                    
                    // 立即将找到的NFC卡添加到列表中
                    const newCard = {
                        id: `found_${Date.now()}`,
                        nfc_id: nfcId,
                        name: `NFC卡 ${nfcId.slice(-8)}`, // 使用卡号后8位作为默认名称
                        permission: true,
                        createTime: new Date().toISOString(),
                        source: 'found',
                        isNew: true
                    };
                    
                    // 获取现有列表并添加新卡片
                    const currentList = this.data.nfcList || [];
                    const updatedList = [...currentList, newCard];
                    
                    this.setData({
                        nfcList: updatedList,
                        nfcCount: updatedList.length
                    });
                    
                    console.log('✅ 找到的NFC卡已添加到列表:', newCard);
                    
                    // 不再自动重新加载列表，保持用户找到的卡片
                    console.log('💾 用户找到的卡片将永久保留，不会被自动删除');
                }
                
                // 寻找成功，重置状态
                setTimeout(() => {
                    this.setData({
                        isAddingNFC: false,
                        addStatus: 'idle',
                        addMessage: ''
                    });
                    console.log('🔄 寻找成功，状态已重置为空闲状态');
                }, 2000);
                
            } else {
                // 没有找到NFC卡号，但指令发送成功 - 继续等待NFC卡贴近
                console.log('⏳ 寻卡指令发送成功，等待NFC卡贴近识别...');
                console.log('📊 响应数据详情:', responseData);
                
                // 保持等待状态，提示用户贴近NFC卡
                this.setData({
                    addStatus: 'waiting',
                    addMessage: '请将NFC卡贴近设备进行识别（30秒内）'
                });
                
                wx.showToast({
                    title: '请将NFC卡贴近设备',
                    icon: 'none',
                    duration: 3000
                });
                
                console.log('⏰ 开始30秒等待计时...');
                
                // 设置30秒超时
                this.findTimeout = setTimeout(() => {
                    console.log('⏰ 30秒超时，未检测到NFC卡');
                    
                    this.setData({
                        isAddingNFC: false,
                        addStatus: 'error',
                        addMessage: '30秒内未检测到NFC卡，请重试'
                    });
                    
                    wx.showToast({
                        title: '30秒内未检测到NFC卡',
                        icon: 'none',
                        duration: 3000
                    });
                    
                    console.log('🔄 超时后状态已重置');
                }, 30000); // 30秒超时
            }
        } else {
            console.error('❌ NFC寻找失败');
            console.log('📊 失败响应数据:', responseData);
            
            this.setData({
                isAddingNFC: false,
                addStatus: 'error',
                addMessage: 'NFC寻找失败: ' + (responseData.message || '未知错误')
            });
            
            wx.showToast({
                title: 'NFC寻找失败',
                icon: 'error',
                duration: 3000
            });
        }
    },

    // 新增：寻找新卡片（寻找流程）
    findNewCard() {
        console.log('🔍 寻找新NFC卡（寻找流程）');
        
        // 检查是否正在寻找
        if (this.data.isAddingNFC) {
            wx.showToast({
                title: '正在寻找中，请稍候',
                icon: 'none'
            });
            return;
        }
        
        // 开始NFC寻找流程
        this.findNFC();
    },

    // 显示卡片操作选项
    showCardOptions(e) {
        const { id } = e.currentTarget.dataset;
        const card = this.data.nfcList.find(item => item.id === id);
        
        if (!card) return;
        
        wx.showActionSheet({
            itemList: ['重命名', '删除', '设置权限'],
            success: (res) => {
                switch (res.tapIndex) {
                    case 0:
                        this.renameNFC({ currentTarget: { dataset: { id, name: card.name } } });
                        break;
                    case 1:
                        this.deleteNFC({ currentTarget: { dataset: { id, name: card.name } } });
                        break;
                    case 2:
                        this.setNFCPermission({ currentTarget: { dataset: { id, name: card.name, permission: card.permission } } });
                        break;
                }
            }
        });
    },

    // 显示教程
    showTutorial() {
        wx.showModal({
            title: '如何添加NFC卡',
            content: '1. 点击下方"+"按钮\n2. 将NFC卡贴近设备\n3. 等待识别完成\n4. 设置卡片名称和权限',
            showCancel: false
        });
    },

    // 返回上一页
    navigateBack() {
        wx.navigateBack();
    },

    // 删除NFC卡
    deleteNFC(e) {
        const { id, name } = e.currentTarget.dataset;
        
        wx.showModal({
            title: '删除NFC卡',
            content: `确定要删除NFC卡"${name}"吗？`,
            success: async (res) => {
                if (res.confirm) {
                    try {
                        const result = await this.nfcApi.deleteNFC(this.data.vehicleId, id);
                        
                        if (result.code === 200) {
                            wx.showToast({
                                title: '删除成功',
                                icon: 'success'
                            });
                            this.loadNFCList();
                        } else {
                            wx.showToast({
                                title: '删除失败',
                                icon: 'error'
                            });
                        }
                    } catch (error) {
                        console.error('删除NFC失败:', error);
                        wx.showToast({
                            title: '网络错误',
                            icon: 'error'
                        });
                    }
                }
            }
        });
    },

    // 重命名NFC卡
    renameNFC(e) {
        const { id, name } = e.currentTarget.dataset;
        
        // 获取完整的卡片信息，确保使用正确的nfc_id
        const card = this.data.nfcList.find(item => item.id === id);
        if (!card) {
            wx.showToast({
                title: '卡片不存在',
                icon: 'error'
            });
            return;
        }
        
        // 使用nfc_id而不是id（后端API需要nfc_id）
        const nfcId = card.nfc_id || card.nfcId || id;
        
        wx.showModal({
            title: '重命名NFC卡',
            content: '请输入新的名称',
            editable: true,
            placeholderText: name || card.name,
            success: async (res) => {
                if (res.confirm && res.content) {
                    try {
                        console.log('✏️ 重命名NFC卡:', { vehicleId: this.data.vehicleId, nfcId, newName: res.content });
                        const result = await this.nfcApi.renameNFC(this.data.vehicleId, nfcId, res.content);
                        
                        if (result.code === 200) {
                            wx.showToast({
                                title: '重命名成功',
                                icon: 'success'
                            });
                            // 从数据库重新加载列表，确保数据同步
                            this.loadNFCList();
                        } else {
                            wx.showToast({
                                title: result.message || '重命名失败',
                                icon: 'error'
                            });
                        }
                    } catch (error) {
                        console.error('重命名NFC失败:', error);
                        wx.showToast({
                            title: error.message || '网络错误',
                            icon: 'error'
                        });
                    }
                }
            }
        });
    },

    // 设置NFC权限
    setNFCPermission(e) {
        const { id, name, permission } = e.currentTarget.dataset;
        
        // 获取完整的卡片信息，确保使用正确的nfc_id
        const card = this.data.nfcList.find(item => item.id === id);
        if (!card) {
            wx.showToast({
                title: '卡片不存在',
                icon: 'error'
            });
            return;
        }
        
        // 使用nfc_id而不是id（后端API需要nfc_id）
        const nfcId = card.nfc_id || card.nfcId || id;
        const currentPermission = card.permission || permission;
        const newPermission = currentPermission === 'read' || currentPermission === 'normal' ? 'write' : 'read';
        
        wx.showModal({
            title: '设置权限',
            content: `确定要将NFC卡"${name || card.name}"的权限设置为${newPermission === 'read' ? '只读' : '读写'}吗？`,
            success: async (res) => {
                if (res.confirm) {
                    try {
                        console.log('🔐 设置NFC权限:', { vehicleId: this.data.vehicleId, nfcId, newPermission });
                        // 后端API期望的权限值可能是 'normal'/'admin' 或 'read'/'write'
                        // 根据后端文档，使用 'normal' 和 'admin'
                        const backendPermission = newPermission === 'read' ? 'normal' : 'admin';
                        const result = await this.nfcApi.setNFCPermission(this.data.vehicleId, nfcId, backendPermission);
                        
                        if (result.code === 200) {
                            wx.showToast({
                                title: '权限设置成功',
                                icon: 'success'
                            });
                            // 从数据库重新加载列表，确保数据同步
                            this.loadNFCList();
                        } else {
                            wx.showToast({
                                title: result.message || '权限设置失败',
                                icon: 'error'
                            });
                        }
                    } catch (error) {
                        console.error('设置NFC权限失败:', error);
                        wx.showToast({
                            title: error.message || '网络错误',
                            icon: 'error'
                        });
                    }
                }
            }
        });
    },

    // 刷新NFC列表（供外部调用）
    refreshNFCList() {
        this.loadNFCList();
    },

    // 新增：处理滑动器变化事件
    onSwiperChange(e) {
        const current = e.detail.current;
        console.log('🔄 滑动到卡片:', current + 1);
        
        this.setData({
            currentSwiperIndex: current
        });
        
        // 保存当前滑动索引到本地存储，以便下次进入页面时恢复
        try {
            const stateKey = `nfc_state_${this.data.vehicleId}`;
            wx.setStorageSync(stateKey, {
                currentSwiperIndex: current,
                timestamp: Date.now()
            });
            console.log('💾 已保存当前滑动索引:', current);
        } catch (error) {
            console.warn('⚠️ 保存滑动索引失败:', error);
        }
        
        // 可以在这里添加其他滑动相关的逻辑
        // 比如更新页面标题、显示当前卡片信息等
    },

    onUnload() {
        console.log('📱 NFC管理页面卸载');
        
        // 清理WebSocket连接
        if (this.data.vehicleController) {
            this.data.vehicleController.disconnect();
        }
        
        // 清理NFC添加WebSocket连接
        if (this.addNfcSocket) {
            this.addNfcSocket.close();
            console.log('🧹 清理NFC添加WebSocket连接');
        }
        
        // 清理寻找超时定时器
        if (this.findTimeout) {
            clearTimeout(this.findTimeout);
            console.log('🧹 清理寻找超时定时器');
        }
        
        // 清理NFC添加超时定时器
        if (this.data.addNfcTimeoutTimer) {
            clearTimeout(this.data.addNfcTimeoutTimer);
            console.log('🧹 清理NFC添加超时定时器');
        }
    },

    // 新增：显示添加卡片弹窗
    showAddCardModal() {
        console.log('🎯 点击了添加卡片按钮');
        this.setData({
            showAddCardModal: true,
            addCardNumber: '',
            addCardStatus: 'idle',
            addCardMessage: ''
        });
        console.log('✅ 弹窗状态已设置为显示');
    },

    // 新增：隐藏添加卡片弹窗
    hideAddCardModal() {
        this.setData({
            showAddCardModal: false,
            addCardNumber: '',
            addCardStatus: 'idle',
            addCardMessage: ''
        });
    },

    // 新增：阻止事件冒泡
    stopPropagation() {
        // 阻止事件冒泡，防止点击弹窗内容时关闭弹窗
        return;
    },

    // 新增：输入卡号
    onAddCardNumberInput(e) {
        this.setData({
            addCardNumber: e.detail.value
        });
    },

    // 新增：验证NFC卡号格式
    validateNFCId(nfcId) {
        if (!nfcId || typeof nfcId !== 'string') {
            return false;
        }
        
        // 支持多种格式：0x开头、纯数字、带字母等
        const patterns = [
            /^0x[0-9A-Fa-f]+$/, // 0x开头的十六进制
            /^[0-9A-Fa-f]+$/, // 纯十六进制
            /^[0-9]+$/, // 纯数字
            /^[0-9A-Fa-f]{8,}$/ // 至少8位的十六进制
        ];
        
        return patterns.some(pattern => pattern.test(nfcId));
    },

    // 新增：添加NFC卡片
    async addNFCCard() {
        console.log('🎯 点击了添加按钮，开始执行addNFCCard方法');
        console.log('🔍 当前页面数据:', this.data);
        console.log('🔍 按钮状态检查:', {
            isAddingCard: this.data.isAddingCard,
            addCardNumber: this.data.addCardNumber,
            addCardNumberTrimmed: this.data.addCardNumber ? this.data.addCardNumber.trim() : '',
            hasContent: this.data.addCardNumber && this.data.addCardNumber.trim().length > 0
        });
        
        const { addCardNumber, vehicleId } = this.data;
        console.log('📋 当前数据:', { addCardNumber, vehicleId });
        
        if (!addCardNumber.trim()) {
            console.log('❌ 卡号为空');
            this.setData({
                addCardStatus: 'error',
                addCardMessage: '请输入卡号'
            });
            return;
        }

        console.log('✅ 卡号不为空，开始验证格式');
        
        if (!this.validateNFCId(addCardNumber.trim())) {
            console.log('❌ 卡号格式不正确:', addCardNumber);
            this.setData({
                addCardStatus: 'error',
                addCardMessage: '卡号格式不正确，请输入有效的NFC卡号'
            });
            return;
        }

        console.log('✅ 卡号格式验证通过');

        this.setData({
            isAddingCard: true,
            addCardStatus: 'adding',
            addCardMessage: '正在添加NFC卡片...'
        });
        
        console.log('📱 状态已更新为添加中');

        try {
            console.log('🚀 开始调用simpleNfcApi.addNFC方法');
            console.log('📤 调用参数:', { vehicleId, nfcId: addCardNumber.trim() });
            
            // 使用simpleNfcApi添加卡片（与删除功能保持一致）
            const response = await this.simpleNfcApi.addNFC(vehicleId, addCardNumber.trim());
            
            console.log('✅ NFC添加指令发送成功:', response);
            
            // 保存命令ID用于WebSocket订阅
            if (response.code === 200 && response.data && response.data.command_id) {
                this.data.addNfcCommandId = response.data.command_id;
                console.log('📋 保存NFC添加命令ID:', this.data.addNfcCommandId);
                
                // 建立WebSocket订阅
                this._setupWebSocketForAddNFC();
            } else {
                console.log('❌ 未获取到命令ID，直接显示成功');
                this.setData({
                    addCardStatus: 'success',
                    addCardMessage: 'NFC卡片添加成功！',
                    isAddingCard: false
                });

                // 延迟关闭弹窗并刷新列表
                setTimeout(async () => {
                    console.log('🔄 开始刷新NFC列表...');
                    this.hideAddCardModal();
                    
                    // 等待一段时间让硬件处理添加操作
                    await new Promise(resolve => setTimeout(resolve, 3000));
                    
                    // 刷新NFC列表
                    await this.loadNFCList();
                    
                    // 再次检查是否添加成功
                    setTimeout(async () => {
                        console.log('🔄 再次刷新NFC列表确认添加结果...');
                        await this.loadNFCList();
                    }, 2000);
                }, 2000);
            }

        } catch (error) {
            console.error('❌ NFC卡片添加失败:', error);
            
            this.setData({
                addCardStatus: 'error',
                addCardMessage: error.message || '添加失败，请重试',
                isAddingCard: false
            });
        }
    },

    // 新增：为NFC添加建立WebSocket连接
    _setupWebSocketForAddNFC: function() {
        console.log('🔌 设置NFC添加WebSocket连接');
        
        // 关闭之前的连接
        if (this.addNfcSocket) {
            this.addNfcSocket.close();
        }

        // 建立新的WebSocket连接
        this.addNfcSocket = wx.connectSocket({
            url: this.data.apiConfig.wsBaseUrl, // 使用全局配置的WebSocket地址
            success: () => {
                console.log('NFC添加WebSocket连接请求已发送');
            },
            fail: (error) => {
                console.error('NFC添加WebSocket连接失败:', error);
                wx.showToast({
                    title: '连接失败',
                    icon: 'error'
                });
            }
        });

        this.addNfcSocket.onOpen(() => {
            console.log('NFC添加WebSocket连接已建立');
            
            // 发送订阅消息 - 按照开锁关锁的格式
            const subscribeMessage = {
                type: 'subscribe_response',
                vehicleId: this.data.vehicleId,
                commandId: 'ADDNFC',
                command_id: this.data.addNfcCommandId,
                clientId: 'client_1753256662781_00e6utc2r' // 使用提供的客户端ID
            };
            
            console.log('📤 发送NFC添加订阅消息:', subscribeMessage);
            
            this.addNfcSocket.send({
                data: JSON.stringify(subscribeMessage),
                success: () => {
                    console.log('✅ NFC添加订阅消息发送成功');
                },
                fail: (error) => {
                    console.error('❌ NFC添加订阅消息发送失败:', error);
                }
            });
        });

        this.addNfcSocket.onMessage(res => {
            try {
                const data = JSON.parse(res.data);
                console.log('📥 收到NFC添加WebSocket消息:', data);
                
                // 处理硬件响应消息
                if (data.type === 'hardware_response' && data.commandId === 'ADDNFC') {
                    console.log('🔌 收到NFC添加硬件响应:', data.response);
                    
                    if (data.response && data.response.success) {
                        console.log('✅ NFC添加成功，显示成功提示');
                        this._showAddNFCSuccess();
                    } else {
                        console.log('❌ NFC添加失败，显示失败提示');
                        this._showAddNFCFailed();
                    }
                }
                // 处理其他类型的消息（连接成功、订阅成功等）
                else if (data.type === 'connection' || data.type === 'subscribed') {
                    console.log('📡 收到系统消息:', data.message);
                }
            } catch (e) {
                console.error('❌ NFC添加消息解析失败:', e);
            }
        });

        this.addNfcSocket.onError((err) => {
            console.error('❌ NFC添加WebSocket连接失败:', err);
            wx.showToast({
                title: 'WebSocket连接失败',
                icon: 'none'
            });
        });

        this.addNfcSocket.onClose(() => {
            console.log('🔌 NFC添加WebSocket连接已关闭');
        });
    },

    // 新增：显示NFC添加成功提示
    _showAddNFCSuccess: function() {
        console.log('🎉 显示NFC添加成功提示');
        
        // 清除超时定时器
        if (this.data.addNfcTimeoutTimer) {
            clearTimeout(this.data.addNfcTimeoutTimer);
            this.data.addNfcTimeoutTimer = null;
        }
        
        // 更新状态
        this.setData({
            addCardStatus: 'success',
            addCardMessage: 'NFC卡片添加成功！',
            isAddingCard: false
        });
        
        // 创建新卡片对象
        const newCard = {
            id: Date.now(), // 临时ID
            nfc_id: this.data.addCardNumber,
            name: `NFC卡${this.data.nfcList.length + 1}`,
            permission: 'write', // 新添加的卡片默认为读写权限
            source: 'manual_add',
            add_time: new Date().toISOString()
        };
        
        // 使用新的添加成功处理方法
        this.handleNFCAddSuccess(newCard);
        
        // 延迟关闭弹窗
        setTimeout(() => {
            this.hideAddCardModal();
        }, 2000);
    },

    // 新增：显示NFC添加失败提示
    _showAddNFCFailed: function() {
        console.log('❌ 显示NFC添加失败提示');
        
        // 清除超时定时器
        if (this.data.addNfcTimeoutTimer) {
            clearTimeout(this.data.addNfcTimeoutTimer);
            this.data.addNfcTimeoutTimer = null;
        }
        
        // 更新状态
        this.setData({
            addCardStatus: 'error',
            addCardMessage: 'NFC添加失败，请重试',
            isAddingCard: false
        });
        
        // 显示失败弹窗
        wx.showToast({
            title: 'NFC添加失败',
            icon: 'error',
            duration: 2000
        });
    },

    // 新增：处理NFC添加响应
    handleNFCAddResponse(responseData) {
        try {
            console.log('📥 收到NFC添加响应:', responseData);
            
            if (responseData.command === 'ADDNFC') {
                if (responseData.result === 'success') {
                    console.log('✅ NFC添加成功:', responseData.nfcid);
                    
                    // 创建新卡片对象
                    const newCard = {
                        id: Date.now(), // 临时ID
                        nfc_id: responseData.nfcid || this.data.addCardNumber,
                        name: `NFC卡${this.data.nfcList.length + 1}`,
                        permission: 'write', // 新添加的卡片默认为读写权限
                        source: 'added',
                        add_time: new Date().toISOString()
                    };
                    
                    // 使用新的添加成功处理方法
                    this.handleNFCAddSuccess(newCard);
                    
                    // 延迟关闭弹窗
                    setTimeout(() => {
                        this.hideAddCardModal();
                    }, 2000);
                    
                } else {
                    console.log('❌ NFC添加失败:', responseData);
                    
                    this.setData({
                        addCardStatus: 'error',
                        addCardMessage: '添加失败，请检查卡号是否正确',
                        isAddingCard: false
                    });
                }
            }
        } catch (error) {
            console.error('❌ 处理NFC添加响应失败:', error);
        }
    },

    // 新增：初始化全局WebSocket连接和永久订阅
    initGlobalWebSocket: function() {
        console.log('🌐 NFC管理页面：初始化全局WebSocket连接...');
        
        // 如果已有连接，先关闭
        if (this.globalSocket) {
            this.globalSocket.close();
        }

        const wsUrl = this.data.apiConfig.wsBaseUrl;
        console.log('NFC管理页面：建立全局WebSocket连接:', wsUrl);

        this.globalSocket = wx.connectSocket({
            url: wsUrl,
            header: {
                'Authorization': `Bearer ${wx.getStorageSync('token')}`
            },
            success: () => {
                console.log('NFC管理页面：全局WebSocket连接请求已发送');
            },
            fail: (err) => {
                console.error('NFC管理页面：全局WebSocket连接失败:', err);
            }
        });

        this.globalSocket.onOpen(() => {
            console.log('🌐 NFC管理页面：全局WebSocket连接已建立');
            
            // 建立永久订阅，订阅所有NFC命令
            this.subscribeToNFCCommands();
        });

        this.globalSocket.onError((err) => {
            console.error('NFC管理页面：全局WebSocket连接错误:', err);
        });

        this.globalSocket.onClose(() => {
            console.log('🌐 NFC管理页面：全局WebSocket连接已关闭');
        });

        this.globalSocket.onMessage(res => {
            try {
                const data = JSON.parse(res.data);
                console.log('🌐 NFC管理页面：收到全局WebSocket消息:', data);
                
                // 如果是QUENFC响应，立即处理并清除超时定时器
                if (data.type === 'hardware_response' && data.commandId === 'QUENFC') {
                    console.log('🔍 NFC管理页面：检测到QUENFC响应，立即处理');
                    if (this.data.queryTimeoutTimer) {
                        clearTimeout(this.data.queryTimeoutTimer);
                        this.data.queryTimeoutTimer = null;
                        console.log('✅ NFC管理页面：已清除查询超时定时器');
                    }
                }
                
                // 根据消息类型分发处理
                this.handleGlobalWebSocketMessage(data);
            } catch (e) {
                console.error('NFC管理页面：全局WebSocket消息解析失败:', e);
            }
        });
    },

    // 新增：订阅所有NFC命令
    subscribeToNFCCommands: function() {
        if (!this.globalSocket) {
            console.error('NFC管理页面：全局WebSocket连接不存在');
            return;
        }

        const clientId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const vehicleId = this.data.vehicleId;
        
        // 订阅所有NFC命令
        const commands = ['FINDNFC', 'ADDNFC', 'DELNFC', 'QUENFC'];
        
        commands.forEach(command => {
            const subscribeMessage = {
                type: 'subscribe_response',
                commandId: command,
                vehicleId: vehicleId,
                clientId: clientId,
                permanent: true // 标记为永久订阅
            };
            
            console.log(`📡 NFC管理页面：订阅命令 ${command}:`, subscribeMessage);
            
            this.globalSocket.send({
                data: JSON.stringify(subscribeMessage),
                success: () => {
                    console.log(`✅ NFC管理页面：命令 ${command} 订阅成功`);
                },
                fail: (err) => {
                    console.error(`❌ NFC管理页面：命令 ${command} 订阅失败:`, err);
                }
            });
        });
    },

    // 新增：处理全局WebSocket消息
    handleGlobalWebSocketMessage: function(data) {
        // 处理连接确认消息
        if (data.type === 'connection') {
            console.log('📡 NFC管理页面：收到连接确认:', data.message);
            return;
        }
        
        // 处理订阅确认消息
        if (data.type === 'subscribed') {
            console.log('📡 NFC管理页面：收到订阅确认:', data.message);
            return;
        }
        
        // 处理硬件响应消息
        if (data.type === 'hardware_response') {
            console.log('🔧 NFC管理页面：收到硬件响应:', data);
            console.log('🔍 硬件响应详情:', {
                type: data.type,
                commandId: data.commandId,
                vehicleId: data.vehicleId,
                hasResponse: !!data.response,
                responseKeys: data.response ? Object.keys(data.response) : []
            });
            
            // 根据命令类型分发处理
            switch (data.commandId) {
                case 'FINDNFC':
                    this.handleFindNFCResponse(data);
                    break;
                case 'ADDNFC':
                    this.handleAddNFCResponse(data);
                    break;
                case 'DELNFC':
                    console.log('🗑️ 检测到DELNFC硬件响应，准备处理...');
                    this.handleDeleteNFCResponse(data);
                    break;
                case 'QUENFC':
                    this.handleQueryNFCResponse(data);
                    break;
                default:
                    console.log('NFC管理页面：未知命令类型:', data.commandId);
            }
        } else {
            // 记录所有其他类型的消息，帮助调试
            console.log('📨 NFC管理页面：收到其他类型消息:', {
                type: data.type,
                commandId: data.commandId,
                vehicleId: data.vehicleId
            });
        }
    },

    // 新增：处理寻找NFC响应
    handleFindNFCResponse: function(data) {
        console.log('🔍 NFC管理页面：处理寻找NFC响应:', data);
        
        const response = data.response || {};
        
        // 检查响应中是否包含NFC卡信息
        // FINDNFC命令：只有真正检测到NFC卡时才显示成功
        // 需要检查响应中是否有nfcid、nfc_id等字段（支持字符串和数组格式）
        let nfcId = null;
        let nfcIds = [];
        
        // 尝试多种方式提取NFC卡信息
        if (response.nfcid) {
            if (Array.isArray(response.nfcid)) {
                nfcIds = response.nfcid;
                nfcId = nfcIds[0];
            } else if (typeof response.nfcid === 'string') {
                nfcId = response.nfcid;
                nfcIds = [nfcId];
            }
        } else if (response.nfc_id) {
            if (Array.isArray(response.nfc_id)) {
                nfcIds = response.nfc_id;
                nfcId = nfcIds[0];
            } else if (typeof response.nfc_id === 'string') {
                nfcId = response.nfc_id;
                nfcIds = [nfcId];
            }
        } else if (response.hardwareData) {
            if (response.hardwareData.nfcid) {
                if (Array.isArray(response.hardwareData.nfcid)) {
                    nfcIds = response.hardwareData.nfcid;
                    nfcId = nfcIds[0];
                } else if (typeof response.hardwareData.nfcid === 'string') {
                    nfcId = response.hardwareData.nfcid;
                    nfcIds = [nfcId];
                }
            } else if (response.hardwareData.nfc_id) {
                if (Array.isArray(response.hardwareData.nfc_id)) {
                    nfcIds = response.hardwareData.nfc_id;
                    nfcId = nfcIds[0];
                } else if (typeof response.hardwareData.nfc_id === 'string') {
                    nfcId = response.hardwareData.nfc_id;
                    nfcIds = [nfcId];
                }
            }
        }
        
        // 验证NFC卡号是否有效
        const hasNFCId = !!(nfcId && typeof nfcId === 'string' && nfcId.length > 8 && nfcId !== 'WAITING_FOR_NFC');
        
        console.log('🔍 FINDNFC响应检查:', {
            success: response.success,
            hasNFCId: hasNFCId,
            nfcId: nfcId,
            nfcIds: nfcIds,
            nfcid: response.nfcid,
            nfc_id: response.nfc_id,
            hardwareData: response.hardwareData,
            fullResponse: response
        });
        
        // 清除超时定时器（如果存在）
        if (this.data.findNFCTimeout) {
            clearTimeout(this.data.findNFCTimeout);
            this.data.findNFCTimeout = null;
            console.log('✅ 已清除FINDNFC超时定时器');
        }
        
        // 只有真正检测到NFC卡时才显示成功
        if (response.success && hasNFCId) {
            console.log('✅ NFC管理页面：寻找NFC成功，检测到NFC卡:', nfcId, '共', nfcIds.length, '张卡');
            
            // 更新状态
            this.setData({
                isAddingNFC: false, // FINDNFC用于添加流程
                addStatus: 'success',
                addMessage: `NFC卡检测成功：${nfcIds.length > 1 ? nfcIds.join('、') : nfcId}`
            });
            
            // 显示成功提示
            wx.showToast({
                title: `NFC卡检测成功${nfcIds.length > 1 ? `（${nfcIds.length}张）` : ''}`,
                icon: 'success',
                duration: 2000
            });
            
            // 检查检测到的卡是否是新卡，如果是新卡则弹出确认对话框
            this.checkAndAddFoundNFCards(nfcIds);
        } else if (response.success && !hasNFCId) {
            // 指令发送成功，但还没有检测到NFC卡
            console.log('⏳ FINDNFC指令已发送，等待检测NFC卡...');
            console.log('💡 请将NFC卡靠近设备');
            // 保持等待状态，不显示成功提示
            // 状态已经在发送指令时设置为waiting，这里不需要修改
            // 不显示任何提示，让用户继续等待
        } else {
            console.log('❌ NFC管理页面：寻找NFC失败');
            
            // 更新状态
            this.setData({
                isAddingNFC: false,
                addStatus: 'error',
                addMessage: response.message || 'NFC卡检测失败'
            });
            
            // 显示失败提示
            wx.showToast({
                title: response.message || 'NFC卡检测失败',
                icon: 'error',
                duration: 2000
            });
        }
    },

    // 新增：检查并添加找到的NFC卡
    checkAndAddFoundNFCards: function(nfcIds) {
        console.log('🔍 检查找到的NFC卡是否为新卡:', nfcIds);
        
        if (!nfcIds || nfcIds.length === 0) {
            console.log('⚠️ 没有找到NFC卡');
            return;
        }
        
        // 获取当前列表中的NFC卡号
        const currentNfcIds = (this.data.nfcList || []).map(card => card.nfc_id || card.nfcId);
        console.log('📋 当前列表中的NFC卡号:', currentNfcIds);
        
        // 找出新卡（不在当前列表中的卡）
        const newNfcIds = nfcIds.filter(nfcId => {
            const isNew = !currentNfcIds.includes(nfcId);
            console.log(`  - ${nfcId}: ${isNew ? '新卡' : '已存在'}`);
            return isNew;
        });
        
        if (newNfcIds.length === 0) {
            console.log('ℹ️ 所有找到的卡都已存在于列表中');
            wx.showToast({
                title: '该卡已存在于列表中',
                icon: 'none',
                duration: 2000
            });
            return;
        }
        
        // 如果有新卡，弹出确认对话框
        const cardList = newNfcIds.join('、');
        const cardCount = newNfcIds.length;
        
        wx.showModal({
            title: '检测到新NFC卡',
            content: `检测到 ${cardCount} 张新NFC卡：${cardList}\n\n是否添加到卡包列表？`,
            confirmText: '添加',
            cancelText: '取消',
            success: (res) => {
                if (res.confirm) {
                    console.log('✅ 用户确认添加新卡:', newNfcIds);
                    // 用户点击"添加到列表"
                    this.addFoundNFCardsToList(newNfcIds);
                } else {
                    console.log('❌ 用户取消添加新卡');
                }
            },
            fail: (err) => {
                console.error('❌ 显示确认对话框失败:', err);
            }
        });
    },
    
    // 新增：将找到的NFC卡添加到列表
    addFoundNFCardsToList: async function(nfcIds) {
        console.log('➕ 开始将找到的NFC卡添加到列表:', nfcIds);
        
        if (!nfcIds || nfcIds.length === 0) {
            console.log('⚠️ 没有需要添加的NFC卡');
            return;
        }
        
        try {
            // 显示加载提示
            wx.showLoading({
                title: '正在添加NFC卡...',
                mask: true
            });
            
            // 1. 调用后端API保存到数据库
            const addPromises = nfcIds.map(async (nfcId) => {
                try {
                    console.log(`📤 发送添加NFC卡请求: ${nfcId}`);
                    const response = await this.nfcApi.addNFCByCardNumber(this.data.vehicleId, nfcId);
                    console.log(`✅ NFC卡添加成功: ${nfcId}`, response);
                    return { success: true, nfcId: nfcId };
                } catch (error) {
                    console.error(`❌ NFC卡添加失败: ${nfcId}`, error);
                    return { success: false, nfcId: nfcId, error: error.message };
                }
            });
            
            const results = await Promise.all(addPromises);
            const successCount = results.filter(r => r.success).length;
            const failCount = results.filter(r => !r.success).length;
            
            console.log(`📊 添加结果: 成功 ${successCount} 张，失败 ${failCount} 张`);
            
            // 2. 将成功添加的卡格式化并添加到列表
            const successNfcIds = results.filter(r => r.success).map(r => r.nfcId);
            
            if (successNfcIds.length > 0) {
                // 格式化新卡
                const formattedCards = this.formatNFCardsForDisplay(successNfcIds);
                
                // 获取当前列表
                const currentList = this.data.nfcList || [];
                
                // 合并到现有列表（避免重复）
                const existingIds = currentList.map(card => card.nfc_id || card.nfcId);
                const newCards = formattedCards.filter(card => !existingIds.includes(card.nfc_id));
                
                // 合并列表
                const mergedList = [...currentList, ...newCards];
                
                // 重新编号
                const renumberedList = mergedList.map((card, index) => ({
                    ...card,
                    cardNumber: index + 1,
                    name: card.name || `NFC卡${index + 1}` // 保持原有名称或使用默认名称
                }));
                
                // 更新列表
                this.setData({
                    nfcList: renumberedList,
                    nfcCount: renumberedList.length,
                    currentSwiperIndex: this.data.currentSwiperIndex || 0
                });
                
                // 保存到本地存储
                try {
                    const storageKey = `nfc_list_${this.data.vehicleId}`;
                    const stateKey = `nfc_state_${this.data.vehicleId}`;
                    wx.setStorageSync(storageKey, renumberedList);
                    wx.setStorageSync(stateKey, {
                        currentSwiperIndex: this.data.currentSwiperIndex || 0,
                        timestamp: Date.now()
                    });
                    console.log('💾 NFC卡列表已保存到本地存储');
                } catch (error) {
                    console.error('❌ 保存NFC卡列表到本地存储失败:', error);
                }
                
                // 显示成功提示
                wx.hideLoading();
                if (failCount === 0) {
                    wx.showToast({
                        title: `成功添加 ${successCount} 张NFC卡`,
                        icon: 'success',
                        duration: 2000
                    });
                } else {
                    wx.showToast({
                        title: `添加 ${successCount} 张成功，${failCount} 张失败`,
                        icon: 'none',
                        duration: 3000
                    });
                }
            } else {
                // 所有卡都添加失败
                wx.hideLoading();
                wx.showToast({
                    title: '添加失败，请重试',
                    icon: 'error',
                    duration: 2000
                });
            }
            
        } catch (error) {
            console.error('❌ 添加NFC卡到列表失败:', error);
            wx.hideLoading();
            wx.showToast({
                title: '添加失败，请重试',
                icon: 'error',
                duration: 2000
            });
        }
    },

    // 新增：处理添加NFC响应
    handleAddNFCResponse: function(data) {
        console.log('➕ NFC管理页面：处理添加NFC响应:', data);
        
        // 关闭可能存在的加载提示
        wx.hideLoading();
        
        if (data.response && data.response.success) {
            console.log('✅ NFC管理页面：添加NFC成功');
            
            // 更新状态
            this.setData({
                isAddingNFC: false,
                addStatus: 'success',
                addMessage: 'NFC卡添加成功'
            });
            
            // 显示成功提示
            wx.showToast({
                title: 'NFC卡添加成功',
                icon: 'success',
                duration: 2000
            });
            
            // 刷新NFC列表（从服务器重新加载）
            setTimeout(() => {
                this.loadNFCList();
            }, 1000);
        } else {
            console.log('❌ NFC管理页面：添加NFC失败');
            
            // 提取错误信息
            const errorMessage = data.response?.message || 'NFC卡添加失败';
            
            // 更新状态
            this.setData({
                isAddingNFC: false,
                addStatus: 'error',
                addMessage: errorMessage
            });
            
            // 显示失败提示
            wx.showToast({
                title: errorMessage.length > 10 ? errorMessage.substring(0, 10) + '...' : errorMessage,
                icon: 'error',
                duration: 2000
            });
        }
    },

    // 新增：处理删除NFC响应
    handleDeleteNFCResponse: function(data) {
        console.log('🗑️ NFC管理页面：处理删除NFC响应:', data);
        
        // 清除删除超时定时器（如果存在）
        if (this.data.deleteTimeoutTimer) {
            clearTimeout(this.data.deleteTimeoutTimer);
            this.data.deleteTimeoutTimer = null;
            console.log('✅ 已清除删除超时定时器');
        }
        
        const response = data.response || {};
        
        // 检查响应是否成功（支持多种成功标志）
        const isSuccess = response.success === true || 
                         response.result === 'success' ||
                         (response.hardwareData && response.hardwareData.result === 'success');
        
        console.log('🔍 删除响应检查:', {
            success: response.success,
            result: response.result,
            hardwareData: response.hardwareData,
            isSuccess: isSuccess,
            fullResponse: response
        });
        
        if (isSuccess) {
            console.log('✅ NFC管理页面：删除NFC成功');
            
            // 获取待删除的卡片信息
            const pendingCard = this.data.pendingDeleteCard;
            if (!pendingCard) {
                console.warn('⚠️ 未找到待删除的卡片信息');
            }
            
            // 从列表中移除被删除的卡片
            const currentList = this.data.nfcList || [];
            const deletedNfcId = pendingCard?.nfc_id || pendingCard?.nfcId;
            
            console.log('🗑️ 准备从列表中移除卡片:', {
                deletedNfcId,
                pendingCard,
                currentListLength: currentList.length
            });
            
            // 过滤掉被删除的卡片（通过nfc_id匹配）
            const updatedList = currentList.filter(card => {
                const cardNfcId = card.nfc_id || card.nfcId;
                const shouldKeep = cardNfcId !== deletedNfcId;
                if (!shouldKeep) {
                    console.log('🗑️ 移除卡片:', card);
                }
                return shouldKeep;
            });
            
            console.log('📊 删除后的列表:', {
                before: currentList.length,
                after: updatedList.length,
                removed: currentList.length - updatedList.length
            });
            
            // 重新排序并分配编号（只更新编号，保留原有名称）
            const reorderedList = updatedList.map((card, index) => {
                return {
                    ...card,
                    cardNumber: index + 1
                    // 保留原有名称，不修改
                };
            });
            
            // 确保当前滑动索引不超过列表长度
            const maxIndex = Math.max(0, reorderedList.length - 1);
            const currentIndex = this.data.currentSwiperIndex || 0;
            const validIndex = Math.min(currentIndex, maxIndex);
            
            // 更新状态和列表
            this.setData({
                isDeletingNFC: false,
                deleteStatus: 'success',
                deleteMessage: 'NFC卡删除成功',
                nfcList: reorderedList || [],
                nfcCount: reorderedList ? reorderedList.length : 0,
                currentSwiperIndex: validIndex || 0,
                pendingDeleteCard: null // 清除待删除卡片
            });
            
            // 保存到本地存储
            try {
                const storageKey = `nfc_list_${this.data.vehicleId}`;
                const stateKey = `nfc_state_${this.data.vehicleId}`;
                wx.setStorageSync(storageKey, reorderedList);
                wx.setStorageSync(stateKey, {
                    currentSwiperIndex: validIndex,
                    timestamp: Date.now()
                });
                console.log('💾 删除后的列表已保存到本地存储');
            } catch (error) {
                console.error('❌ 保存删除后的列表失败:', error);
            }
            
            // 显示成功提示
            wx.showToast({
                title: 'NFC卡删除成功',
                icon: 'success',
                duration: 2000
            });
            
            console.log('✅ 卡片已从页面移除，编号已重新排序');
        } else {
            console.log('❌ NFC管理页面：删除NFC失败');
            
            // 提取错误信息
            const errorMessage = response.message || 
                                response.hardwareData?.message || 
                                'NFC卡删除失败';
            
            console.log('❌ 删除失败详情:', {
                errorMessage: errorMessage,
                response: response,
                hardwareData: response.hardwareData
            });
            
            // 更新状态
            this.setData({
                isDeletingNFC: false,
                deleteStatus: 'error',
                deleteMessage: errorMessage,
                pendingDeleteCard: null // 清除待删除卡片
            });
            
            // 显示失败提示（显示具体错误信息）
            wx.showToast({
                title: errorMessage.length > 10 ? errorMessage.substring(0, 10) + '...' : errorMessage,
                icon: 'error',
                duration: 3000
            });
        }
    },

    // 新增：处理查询NFC响应
    handleQueryNFCResponse: function(data) {
        console.log('📋 NFC管理页面：处理查询NFC响应:', data);
        console.log('📋 当前 isQueryingNFC 状态:', this.data.isQueryingNFC);
        console.log('📋 完整响应数据:', JSON.stringify(data, null, 2));
        
        // 保存 this 引用
        const that = this;
        
        // 清除超时定时器（确保清除）
        if (that.data.queryTimeoutTimer) {
            clearTimeout(that.data.queryTimeoutTimer);
            that.data.queryTimeoutTimer = null;
            console.log('✅ 已清除查询超时定时器');
        }
        
        // 无论成功或失败，都先恢复按钮状态
        console.log('🔄 恢复按钮状态为 false');
        that.setData({
                isQueryingNFC: false,
                queryStatus: 'idle',
                queryMessage: ''
        });
        console.log('✅ 按钮状态已恢复，isQueryingNFC:', that.data.isQueryingNFC);
        
        // 检查响应格式：支持 data.response.success 或 data.response.result === 'success'
        const isSuccess = (data.response && data.response.success === true) || 
                         (data.response && data.response.result === 'success');
        
        console.log('🔍 响应判断结果:', {
            hasResponse: !!data.response,
            responseSuccess: data.response?.success,
            responseResult: data.response?.result,
            isSuccess: isSuccess
        });
        
        if (isSuccess) {
            console.log('✅ NFC管理页面：查询NFC成功');
            
            // 将WebSocket响应数据转换为 handleNFCQueryResponse 期望的格式
            // 优先提取 hardwareData.nfcid，然后是 nfcCards
            let nfcCardsData = [];
            
            // 尝试多种方式提取NFC卡数据
            if (data.response.hardwareData && data.response.hardwareData.nfcid && Array.isArray(data.response.hardwareData.nfcid)) {
                nfcCardsData = data.response.hardwareData.nfcid;
                console.log('📋 从 hardwareData.nfcid 提取:', nfcCardsData);
            } else if (data.response.nfcCards && Array.isArray(data.response.nfcCards)) {
                nfcCardsData = data.response.nfcCards;
                console.log('📋 从 nfcCards 提取:', nfcCardsData);
            } else if (data.response.nfc_cards && Array.isArray(data.response.nfc_cards)) {
                nfcCardsData = data.response.nfc_cards;
                console.log('📋 从 nfc_cards 提取:', nfcCardsData);
            } else if (data.response.nfcid && Array.isArray(data.response.nfcid)) {
                nfcCardsData = data.response.nfcid;
                console.log('📋 从 nfcid 提取:', nfcCardsData);
            }
            
            console.log('📋 最终提取的NFC卡数据:', nfcCardsData);
            
            const responseData = {
                result: 'success',
                ...data.response,
                // 确保NFC卡数据正确传递
                nfcCards: nfcCardsData,
                nfc_cards: nfcCardsData,
                nfcid: nfcCardsData,
                // 保留 hardwareData 以便后续处理
                hardwareData: data.response.hardwareData || {}
            };
            
            // 调用 handleNFCQueryResponse 处理实际的NFC卡数据
            // 注意：这个方法内部也会设置 isQueryingNFC: false，但我们已经提前设置了
            that.handleNFCQueryResponse(responseData);
        } else {
            console.log('❌ NFC管理页面：查询NFC失败');
            
            // 显示失败提示
                wx.showToast({
                    title: 'NFC卡查询失败',
                    icon: 'error',
                    duration: 2000
                });
        }
    },

    // 新增：页面卸载时清理全局WebSocket连接
    onUnload: function() {
        // 清理全局WebSocket连接
        if (this.globalSocket) {
            this.globalSocket.close();
            this.globalSocket = null;
        }
        
        // 清理VehicleController
        if (this.vehicleController) {
            this.vehicleController.disconnect();
            this.vehicleController = null;
        }
    }
}); 