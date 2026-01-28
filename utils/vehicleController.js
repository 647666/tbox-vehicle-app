// vehicleController.js - 车辆控制器
// 用于管理车辆相关的WebSocket连接和状态

class VehicleController {
  constructor(vehicleId) {
    this.vehicleId = vehicleId;
    this.isConnected = false;
    this.socket = null;
    this.callbacks = {};
  }

  // 连接WebSocket
  connect(wsUrl, callbacks = {}) {
    if (this.isConnected) {
      console.log('VehicleController: 已经连接，跳过重复连接');
      return;
    }

    console.log('VehicleController: 连接WebSocket', wsUrl);
    
    this.callbacks = { ...this.callbacks, ...callbacks };
    
    this.socket = wx.connectSocket({
      url: wsUrl,
      header: {
        'Authorization': `Bearer ${wx.getStorageSync('token')}`
      },
      success: () => {
        console.log('VehicleController: WebSocket连接请求已发送');
      },
      fail: (err) => {
        console.error('VehicleController: WebSocket连接失败', err);
        if (this.callbacks.onError) {
          this.callbacks.onError(err);
        }
      }
    });

    this.socket.onOpen(() => {
      console.log('VehicleController: WebSocket连接已建立');
      this.isConnected = true;
      if (this.callbacks.onOpen) {
        this.callbacks.onOpen();
      }
    });

    this.socket.onMessage((res) => {
      try {
        const data = JSON.parse(res.data);
        console.log('VehicleController: 收到消息', data);
        
        if (this.callbacks.onMessage) {
          this.callbacks.onMessage(data);
        }
      } catch (e) {
        console.error('VehicleController: 消息解析失败', e);
      }
    });

    this.socket.onError((err) => {
      console.error('VehicleController: WebSocket错误', err);
      this.isConnected = false;
      if (this.callbacks.onError) {
        this.callbacks.onError(err);
      }
    });

    this.socket.onClose(() => {
      console.log('VehicleController: WebSocket连接已关闭');
      this.isConnected = false;
      if (this.callbacks.onClose) {
        this.callbacks.onClose();
      }
    });
  }

  // 发送消息
  send(data) {
    if (!this.isConnected || !this.socket) {
      console.error('VehicleController: WebSocket未连接，无法发送消息');
      return false;
    }

    this.socket.send({
      data: JSON.stringify(data),
      success: () => {
        console.log('VehicleController: 消息发送成功', data);
      },
      fail: (err) => {
        console.error('VehicleController: 消息发送失败', err);
      }
    });
    return true;
  }

  // 断开连接
  disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    this.isConnected = false;
    console.log('VehicleController: 已断开连接');
  }

  // 获取连接状态
  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      vehicleId: this.vehicleId
    };
  }

  // 兼容方法：connectWebSocket（使用全局WebSocket配置）
  connectWebSocket() {
    const { getWsBaseUrl } = require('../api/config.js');
    const wsUrl = getWsBaseUrl();
    console.log('VehicleController: 使用全局WebSocket配置连接', wsUrl);
    this.connect(wsUrl);
  }

  // 兼容方法：safeSendMessage（安全发送消息）
  safeSendMessage(data, onMessageCallback) {
    if (!this.isConnected || !this.socket) {
      console.warn('VehicleController: WebSocket未连接，尝试连接...');
      
      // 如果提供了回调，设置消息回调
      if (onMessageCallback) {
        this.callbacks.onMessage = onMessageCallback;
      }
      
      this.connectWebSocket();
      setTimeout(() => {
        if (this.isConnected) {
          this.send(data);
        } else {
          console.error('VehicleController: 连接失败，无法发送消息');
        }
      }, 1000);
      return false;
    }
    return this.send(data);
  }
}

module.exports = VehicleController;
