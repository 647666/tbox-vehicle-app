// influxdbApi.js - InfluxDB实时数据API接口
import request from './request.js';

class InfluxDBApi {
  constructor() {
    this.baseURL = '/vehicles';
    this.websocket = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectInterval = 3000;
    this.isConnected = false;
    this.callbacks = {
      location: null,
      battery: null,
      error: null
    };
  }

  // ==================== 实时位置信息 ====================

  // 获取车辆实时完整信息
  async getVehicleRealTimeInfo(vehicleId) {
    console.log('🔍 获取车辆实时信息:', vehicleId);
    
    try {
      const response = await request.get(`${this.baseURL}/${vehicleId}/real-time-info`);
      
      if (response.code === 200) {
        console.log('✅ 获取实时信息成功:', response.data);
        return response;
      } else {
        throw new Error(response.message || '获取实时信息失败');
      }
    } catch (error) {
      console.error('❌ 获取实时信息失败:', error);
      throw error;
    }
  }

  // 获取车辆电池信息
  async getVehicleBatteryInfo(vehicleId) {
    console.log('🔋 获取车辆电池信息:', vehicleId);
    
    try {
      const response = await request.get(`${this.baseURL}/${vehicleId}/battery-info`);
      
      if (response.code === 200) {
        console.log('✅ 获取电池信息成功:', response.data);
        return response;
      } else {
        throw new Error(response.message || '获取电池信息失败');
      }
    } catch (error) {
      console.error('❌ 获取电池信息失败:', error);
      throw error;
    }
  }

  // 获取车辆基本信息
  async getVehicleBasicInfo(vehicleId) {
    console.log('📊 获取车辆基本信息:', vehicleId);
    
    try {
      const response = await request.get(`${this.baseURL}/${vehicleId}/basic-info`);
      
      if (response.code === 200) {
        console.log('✅ 获取基本信息成功:', response.data);
        return response;
      } else {
        throw new Error(response.message || '获取基本信息失败');
      }
    } catch (error) {
      console.error('❌ 获取基本信息失败:', error);
      throw error;
    }
  }

  // 获取车辆位置信息
  async getVehicleLocation(vehicleId) {
    console.log('📍 获取车辆位置信息:', vehicleId);
    
    try {
      const response = await request.get(`${this.baseURL}/${vehicleId}/location`);
      
      if (response.code === 200) {
        console.log('✅ 获取位置信息成功:', response.data);
        return response;
      } else {
        throw new Error(response.message || '获取位置信息失败');
      }
    } catch (error) {
      console.error('❌ 获取位置信息失败:', error);
      throw error;
    }
  }

  // ==================== WebSocket实时连接 ====================

  // 连接WebSocket获取实时数据
  connectWebSocket(vehicleId, callbacks = {}) {
    console.log('🔌 连接InfluxDB WebSocket:', vehicleId);
    
    // 保存回调函数
    this.callbacks = { ...this.callbacks, ...callbacks };
    
    // 构建WebSocket URL
    const wsUrl = `ws://114.55.38.222/ws/vehicles/${vehicleId}/influxdb/`;
    
    try {
      this.websocket = wx.connectSocket({
        url: wsUrl,
        success: () => {
          console.log('✅ WebSocket连接创建成功');
        },
        fail: (error) => {
          console.error('❌ WebSocket连接创建失败:', error);
          this.handleConnectionError(error);
        }
      });

      // 监听连接打开
      this.websocket.onOpen(() => {
        console.log('🔗 WebSocket连接已打开');
        this.isConnected = true;
        this.reconnectAttempts = 0;
        
        // 发送订阅消息
        this.sendSubscriptionMessage(vehicleId);
      });

      // 监听消息
      this.websocket.onMessage((res) => {
        console.log('📨 收到WebSocket消息:', res);
        this.handleMessage(res.data);
      });

      // 监听连接关闭
      this.websocket.onClose(() => {
        console.log('🔌 WebSocket连接已关闭');
        this.isConnected = false;
        this.handleReconnection(vehicleId);
      });

      // 监听错误
      this.websocket.onError((error) => {
        console.error('❌ WebSocket连接错误:', error);
        this.handleConnectionError(error);
      });

    } catch (error) {
      console.error('❌ WebSocket连接异常:', error);
      this.handleConnectionError(error);
    }
  }

  // 发送订阅消息
  sendSubscriptionMessage(vehicleId) {
    if (!this.websocket || !this.isConnected) {
      console.warn('WebSocket未连接，无法发送订阅消息');
      return;
    }

    const message = {
      type: 'subscribe',
      vehicle_id: vehicleId,
      data_types: ['location', 'battery', 'status'],
      timestamp: new Date().toISOString()
    };

    console.log('📤 发送订阅消息:', message);
    
    this.websocket.send({
      data: JSON.stringify(message),
      success: () => {
        console.log('✅ 订阅消息发送成功');
      },
      fail: (error) => {
        console.error('❌ 订阅消息发送失败:', error);
      }
    });
  }

  // 处理接收到的消息
  handleMessage(data) {
    try {
      const message = JSON.parse(data);
      console.log('📨 解析消息:', message);

      switch (message.type) {
        case 'location_update':
          this.handleLocationUpdate(message.data);
          break;
        case 'battery_update':
          this.handleBatteryUpdate(message.data);
          break;
        case 'status_update':
          this.handleStatusUpdate(message.data);
          break;
        case 'error':
          this.handleErrorMessage(message.data);
          break;
        default:
          console.warn('未知消息类型:', message.type);
      }
    } catch (error) {
      console.error('❌ 消息解析失败:', error);
    }
  }

  // 处理位置更新
  handleLocationUpdate(locationData) {
    console.log('📍 处理位置更新:', locationData);
    
    if (this.callbacks.location) {
      this.callbacks.location({
        type: 'location',
        data: {
          latitude: locationData.latitude,
          longitude: locationData.longitude,
          accuracy: locationData.accuracy,
          timestamp: locationData.timestamp,
          speed: locationData.speed,
          heading: locationData.heading,
          altitude: locationData.altitude,
          isOnline: locationData.isOnline
        }
      });
    }
  }

  // 处理电池更新
  handleBatteryUpdate(batteryData) {
    console.log('🔋 处理电池更新:', batteryData);
    
    if (this.callbacks.battery) {
      this.callbacks.battery({
        type: 'battery',
        data: {
          level: batteryData.battery_level || batteryData.level,
          voltage: batteryData.voltage,
          current: batteryData.current,
          temperature: batteryData.device_temp || batteryData.temperature,
          speed: batteryData.speed,
          status: batteryData.status,
          timestamp: batteryData.timestamp || Date.now()
        }
      });
    }
  }

  // 处理状态更新
  handleStatusUpdate(statusData) {
    console.log('📊 处理状态更新:', statusData);
    
    if (this.callbacks.status) {
      this.callbacks.status({
        type: 'status',
        data: {
          isOnline: statusData.isOnline,
          lastSeen: statusData.lastSeen,
          signal: statusData.signal,
          timestamp: statusData.timestamp
        }
      });
    }
  }

  // 处理错误消息
  handleErrorMessage(errorData) {
    console.error('❌ 收到错误消息:', errorData);
    
    if (this.callbacks.error) {
      this.callbacks.error({
        type: 'error',
        data: errorData
      });
    }
  }

  // 处理连接错误
  handleConnectionError(error) {
    console.error('❌ WebSocket连接错误:', error);
    this.isConnected = false;
    
    if (this.callbacks.error) {
      this.callbacks.error({
        type: 'connection_error',
        data: error
      });
    }
  }

  // 处理重连
  handleReconnection(vehicleId) {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('❌ 重连次数已达上限，停止重连');
      return;
    }

    this.reconnectAttempts++;
    console.log(`🔄 尝试重连 (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);

    setTimeout(() => {
      console.log('🔄 开始重连...');
      this.connectWebSocket(vehicleId, this.callbacks);
    }, this.reconnectInterval);
  }

  // 断开WebSocket连接
  disconnect() {
    console.log('🔌 断开WebSocket连接');
    
    if (this.websocket) {
      this.websocket.close({
        success: () => {
          console.log('✅ WebSocket连接已断开');
        },
        fail: (error) => {
          console.error('❌ WebSocket断开失败:', error);
        }
      });
    }
    
    this.isConnected = false;
    this.websocket = null;
  }

  // 获取连接状态
  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      reconnectAttempts: this.reconnectAttempts,
      maxReconnectAttempts: this.maxReconnectAttempts
    };
  }

  // ==================== 历史数据查询 ====================

  // 获取历史位置数据
  async getHistoricalLocation(vehicleId, startTime, endTime, limit = 100) {
    console.log('📊 获取历史位置数据:', { vehicleId, startTime, endTime, limit });
    
    try {
      const response = await request.get(`${this.baseURL}/${vehicleId}/historical-location`, {
        startTime,
        endTime,
        limit
      });
      
      if (response.code === 200) {
        console.log('✅ 获取历史位置数据成功:', response.data.length, '条记录');
        return response;
      } else {
        throw new Error(response.message || '获取历史位置数据失败');
      }
    } catch (error) {
      console.error('❌ 获取历史位置数据失败:', error);
      throw error;
    }
  }

  // 获取历史电池数据
  async getHistoricalBattery(vehicleId, startTime, endTime, limit = 100) {
    console.log('🔋 获取历史电池数据:', { vehicleId, startTime, endTime, limit });
    
    try {
      const response = await request.get(`${this.baseURL}/${vehicleId}/historical-battery`, {
        startTime,
        endTime,
        limit
      });
      
      if (response.code === 200) {
        console.log('✅ 获取历史电池数据成功:', response.data.length, '条记录');
        return response;
      } else {
        throw new Error(response.message || '获取历史电池数据失败');
      }
    } catch (error) {
      console.error('❌ 获取历史电池数据失败:', error);
      throw error;
    }
  }

  // ==================== 数据统计 ====================

  // 获取位置统计信息
  async getLocationStats(vehicleId, timeRange = '24h') {
    console.log('📈 获取位置统计信息:', { vehicleId, timeRange });
    
    try {
      const response = await request.get(`${this.baseURL}/${vehicleId}/location-stats`, {
        timeRange
      });
      
      if (response.code === 200) {
        console.log('✅ 获取位置统计成功:', response.data);
        return response;
      } else {
        throw new Error(response.message || '获取位置统计失败');
      }
    } catch (error) {
      console.error('❌ 获取位置统计失败:', error);
      throw error;
    }
  }

  // 获取电池统计信息
  async getBatteryStats(vehicleId, timeRange = '24h') {
    console.log('📈 获取电池统计信息:', { vehicleId, timeRange });
    
    try {
      const response = await request.get(`${this.baseURL}/${vehicleId}/battery-stats`, {
        timeRange
      });
      
      if (response.code === 200) {
        console.log('✅ 获取电池统计成功:', response.data);
        return response;
      } else {
        throw new Error(response.message || '获取电池统计失败');
      }
    } catch (error) {
      console.error('❌ 获取电池统计失败:', error);
      throw error;
    }
  }

  // ==================== 硬件数据接收 ====================

  // 接收硬件数据
  async receiveHardwareData(data) {
    console.log('📡 接收硬件数据:', data);
    
    try {
      const response = await request.post('/vehicles/data/receive', data);
      
      if (response.code === 200) {
        console.log('✅ 硬件数据接收成功:', response.data);
        return response;
      } else {
        throw new Error(response.message || '硬件数据接收失败');
      }
    } catch (error) {
      console.error('❌ 硬件数据接收失败:', error);
      throw error;
    }
  }

  // ==================== VOUT状态获取 ====================

  // 获取车辆VOUT状态（开关锁状态）
  async getVehicleVOUTStatus(vehicleId) {
    console.log('🔌 获取车辆VOUT状态，车辆ID:', vehicleId);
    
    try {
      const response = await request.get(`${this.baseURL}/${vehicleId}/vout-status`);
      
      if (response.code === 200) {
        console.log('✅ 获取VOUT状态成功:', response.data);
        return response;
      } else {
        throw new Error(response.message || '获取VOUT状态失败');
      }
    } catch (error) {
      console.error('❌ 获取VOUT状态失败:', error);
      throw error;
    }
  }

  // 获取车辆实时状态（包含VOUT）
  async getVehicleRealTimeStatus(vehicleId) {
    console.log('📊 获取车辆实时状态，车辆ID:', vehicleId);
    
    try {
      const response = await request.get(`${this.baseURL}/${vehicleId}/real-time-status`);
      
      if (response.code === 200) {
        console.log('✅ 获取实时状态成功:', response.data);
        return response;
      } else {
        throw new Error(response.message || '获取实时状态失败');
      }
    } catch (error) {
      console.error('❌ 获取实时状态失败:', error);
      throw error;
    }
  }
}

export default new InfluxDBApi();
