class WebSocketListener {
    constructor() {
        this.listeners = new Map();
        this.messageLog = [];
        this.maxLogSize = 100;
    }
    
    // 添加消息监听器
    addListener(type, callback) {
        if (!this.listeners.has(type)) {
            this.listeners.set(type, []);
        }
        this.listeners.get(type).push(callback);
    }
    
    // 移除消息监听器
    removeListener(type, callback) {
        if (this.listeners.has(type)) {
            const callbacks = this.listeners.get(type);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
        }
    }
    
    // 触发消息监听器
    trigger(type, data) {
        this.addToLog(type, data);
        
        if (this.listeners.has(type)) {
            this.listeners.get(type).forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error('监听器执行错误:', error);
                }
            });
        }
    }
    
    // 添加到消息日志
    addToLog(type, data) {
        this.messageLog.push({
            timestamp: new Date().toISOString(),
            type: type,
            data: data
        });
        
        if (this.messageLog.length > this.maxLogSize) {
            this.messageLog.shift();
        }
    }
    
    // 获取消息日志
    getLog() {
        return this.messageLog;
    }
    
    // 清空消息日志
    clearLog() {
        this.messageLog = [];
    }
}

// 创建全局监听器实例
const globalListener = new WebSocketListener();

module.exports = globalListener; 