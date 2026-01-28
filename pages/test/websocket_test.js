// pages/test/websocket_test.js
const VehicleController = require('../../utils/vehicleController.js');

Page({
    data: {
        vehicleId: '862225078009800',
        isConnected: false,
        messageCount: 0,
        messages: []
    },

    onLoad() {
        console.log('🔧 WebSocket测试页面加载');
        this.initVehicleController();
    },

    onUnload() {
        if (this.vehicleController) {
            this.vehicleController.disconnect();
        }
    },

    // 初始化车辆控制器
    initVehicleController() {
        console.log('🚗 初始化车辆控制器，车辆ID:', this.data.vehicleId);
        
        this.vehicleController = new VehicleController(this.data.vehicleId);
        
        // 重写消息处理方法以在页面显示
        const originalHandleWebSocketMessage = this.vehicleController.handleWebSocketMessage.bind(this.vehicleController);
        this.vehicleController.handleWebSocketMessage = (data) => {
            // 调用原始方法
            originalHandleWebSocketMessage(data);
            
            // 在页面显示消息
            this.addMessage('📨 收到消息', data);
        };
        
        // 重写错误处理方法
        const originalShowErrorMessage = this.vehicleController.showErrorMessage.bind(this.vehicleController);
        this.vehicleController.showErrorMessage = (message) => {
            originalShowErrorMessage(message);
            this.addMessage('❌ 错误', message);
        };
        
        // 重写成功处理方法
        const originalShowSuccessMessage = this.vehicleController.showSuccessMessage.bind(this.vehicleController);
        this.vehicleController.showSuccessMessage = (message) => {
            originalShowSuccessMessage(message);
            this.addMessage('✅ 成功', message);
        };
    },

    // 连接WebSocket
    connectWebSocket() {
        console.log('🔌 连接WebSocket');
        this.addMessage('🔌 连接', '正在连接WebSocket...');
        
        this.vehicleController.connectWebSocket();
        
        // 监听连接状态
        const checkConnection = setInterval(() => {
            if (this.vehicleController.isConnected) {
                this.setData({ isConnected: true });
                this.addMessage('✅ 连接', 'WebSocket连接成功');
                clearInterval(checkConnection);
            }
        }, 500);
    },

    // 断开WebSocket
    disconnectWebSocket() {
        console.log('🔌 断开WebSocket');
        this.addMessage('🔌 断开', '正在断开WebSocket...');
        
        this.vehicleController.disconnect();
        this.setData({ isConnected: false });
        this.addMessage('✅ 断开', 'WebSocket已断开');
    },

    // 发送开锁命令
    sendUnlockCommand() {
        console.log('🔓 发送开锁命令');
        this.addMessage('🔓 开锁', '发送开锁命令...');
        
        this.vehicleController.unlock().then(() => {
            this.addMessage('📤 发送', '开锁命令已发送到后端');
        }).catch((error) => {
            this.addMessage('❌ 错误', '发送开锁命令失败: ' + error.message);
        });
    },

    // 发送关锁命令
    sendLockCommand() {
        console.log('🔒 发送关锁命令');
        this.addMessage('🔒 关锁', '发送关锁命令...');
        
        this.vehicleController.lock().then(() => {
            this.addMessage('📤 发送', '关锁命令已发送到后端');
        }).catch((error) => {
            this.addMessage('❌ 错误', '发送关锁命令失败: ' + error.message);
        });
    },

    // 手动订阅
    manualSubscribe() {
        console.log('📋 手动订阅');
        this.addMessage('📋 订阅', '手动订阅车辆消息...');
        
        if (this.vehicleController.isConnected) {
            this.vehicleController.subscribeToVehicle();
            this.addMessage('📤 订阅', '订阅消息已发送');
        } else {
            this.addMessage('❌ 错误', 'WebSocket未连接，无法订阅');
        }
    },

    // 清空消息
    clearMessages() {
        this.setData({
            messages: [],
            messageCount: 0
        });
        this.addMessage('🧹 清空', '消息已清空');
    },

    // 添加消息到列表
    addMessage(type, content) {
        const messages = this.data.messages;
        const timestamp = new Date().toLocaleTimeString();
        
        messages.unshift({
            id: Date.now(),
            type: type,
            content: content,
            timestamp: timestamp
        });
        
        // 限制消息数量
        if (messages.length > 50) {
            messages.pop();
        }
        
        this.setData({
            messages: messages,
            messageCount: messages.length
        });
    }
}); 