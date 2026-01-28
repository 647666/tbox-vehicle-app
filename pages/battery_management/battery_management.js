// battery_management.js - 电池管理页面
import influxdbApi from '../../api/influxdbApi.js';

Page({
  data: {
    vehicleId: '',
    
    // 实时电池数据
    batteryData: {
      level: 0,           // 电池电量百分比
      voltage: 0,         // 电压
      current: 0,         // 电流
      temperature: 0,     // 设备温度
      speed: 0,           // 速度
      status: 'unknown',  // 电池状态
      timestamp: null     // 时间戳
    },
    
    // 历史数据
    historyData: {
      battery: [],
      temperature: [],
      speed: []
    },
    
    // 状态信息
    isConnected: false,      // InfluxDB连接状态
    realTimeTracking: false, // 实时跟踪状态
    lastUpdateTime: '',      // 最后更新时间
    
    // 校准数据
    calibrationData: {
      voltageOffset: 0,      // 电压校准偏移
      temperatureOffset: 0,  // 温度校准偏移
      isCalibrated: false    // 是否已校准
    },
    
    // 统计信息
    stats: {
      avgBatteryLevel: 0,    // 平均电池电量
      maxTemperature: 0,     // 最高温度
      avgSpeed: 0,           // 平均速度
      totalDistance: 0       // 总里程
    }
  },

  onLoad: function(options) {
    console.log('电池管理页面加载，参数:', options);
    
    // 设置车辆ID
    const vehicleId = options.vehicleId || '862225078009800';
    this.setData({ vehicleId });
    
    // 初始化页面
    this.initPage();
    
    // 开始实时数据跟踪
    this.startRealTimeTracking();
  },

  onShow: function() {
    // 页面显示时更新时间
    this.updateCurrentTime();
  },

  // 初始化页面
  initPage: function() {
    console.log('🔋 初始化电池管理页面');
    this.updateCurrentTime();
    
    // 加载历史数据
    this.loadHistoricalData();
    
    // 加载校准数据
    this.loadCalibrationData();
  },

  // 开始实时数据跟踪
  startRealTimeTracking: function() {
    console.log('🚀 开始电池实时数据跟踪，车辆ID:', this.data.vehicleId);
    
    if (this.data.realTimeTracking) {
      console.log('实时跟踪已在进行中');
      return;
    }

    this.setData({
      realTimeTracking: true
    });

    // 连接InfluxDB WebSocket
    influxdbApi.connectWebSocket(this.data.vehicleId, {
      battery: (data) => this.handleBatteryUpdate(data),
      location: (data) => this.handleLocationUpdate(data),
      status: (data) => this.handleStatusUpdate(data),
      error: (data) => this.handleError(data)
    });

    // 更新连接状态
    this.updateConnectionStatus();
  },

  // 停止实时数据跟踪
  stopRealTimeTracking: function() {
    console.log('🛑 停止电池实时数据跟踪');
    
    this.setData({
      realTimeTracking: false
    });

    // 关闭WebSocket连接
    influxdbApi.disconnect();

    // 更新连接状态
    this.updateConnectionStatus();
  },

  // 处理电池数据更新
  handleBatteryUpdate: function(data) {
    console.log('🔋 收到电池数据更新:', data);
    
    if (!data.data) {
      console.warn('电池数据无效，跳过更新');
      return;
    }

    const batteryData = {
      level: data.data.level || 0,
      voltage: data.data.voltage || 0,
      current: data.data.current || 0,
      temperature: data.data.temperature || 0,
      speed: data.data.speed || 0,
      status: this.getBatteryStatus(data.data.level),
      timestamp: data.data.timestamp || Date.now()
    };

    this.setData({
      batteryData,
      lastUpdateTime: this.formatTime(batteryData.timestamp)
    });

    // 添加到历史数据
    this.addToHistory(batteryData);

    // 更新统计信息
    this.updateStats();

    // 显示实时更新提示
    if (this.data.realTimeTracking) {
      wx.showToast({
        title: '电池数据已更新',
        icon: 'success',
        duration: 1000
      });
    }
  },

  // 处理位置数据更新（包含速度信息）
  handleLocationUpdate: function(data) {
    console.log('📍 收到位置数据更新:', data);
    
    if (data.data && data.data.speed !== undefined) {
      const currentBatteryData = { ...this.data.batteryData };
      currentBatteryData.speed = data.data.speed;
      currentBatteryData.timestamp = data.data.timestamp || Date.now();
      
      this.setData({
        batteryData: currentBatteryData,
        lastUpdateTime: this.formatTime(currentBatteryData.timestamp)
      });
    }
  },

  // 处理状态更新
  handleStatusUpdate: function(data) {
    console.log('📊 收到状态更新:', data);
    
    this.setData({
      isConnected: data.data.isOnline || false
    });
  },

  // 处理错误
  handleError: function(data) {
    console.error('❌ 电池数据错误:', data);
    
    wx.showToast({
      title: '数据连接错误',
      icon: 'none',
      duration: 2000
    });
  },

  // 获取电池状态
  getBatteryStatus: function(level) {
    if (level >= 80) return 'excellent';
    if (level >= 60) return 'good';
    if (level >= 40) return 'normal';
    if (level >= 20) return 'low';
    if (level >= 10) return 'critical';
    return 'empty';
  },

  // 添加到历史数据
  addToHistory: function(batteryData) {
    const history = { ...this.data.historyData };
    
    // 添加电池数据
    history.battery.push({
      level: batteryData.level,
      voltage: batteryData.voltage,
      timestamp: batteryData.timestamp
    });

    // 添加温度数据
    history.temperature.push({
      temperature: batteryData.temperature,
      timestamp: batteryData.timestamp
    });

    // 添加速度数据
    history.speed.push({
      speed: batteryData.speed,
      timestamp: batteryData.timestamp
    });

    // 限制历史记录数量（保留最近100条）
    const maxHistory = 100;
    if (history.battery.length > maxHistory) {
      history.battery = history.battery.slice(-maxHistory);
      history.temperature = history.temperature.slice(-maxHistory);
      history.speed = history.speed.slice(-maxHistory);
    }

    this.setData({
      historyData: history
    });
  },

  // 更新统计信息
  updateStats: function() {
    const history = this.data.historyData;
    
    if (history.battery.length === 0) return;

    const stats = {
      avgBatteryLevel: this.calculateAverage(history.battery.map(item => item.level)),
      maxTemperature: Math.max(...history.temperature.map(item => item.temperature)),
      avgSpeed: this.calculateAverage(history.speed.map(item => item.speed)),
      totalDistance: this.calculateTotalDistance(history.speed)
    };

    this.setData({ stats });
  },

  // 计算平均值
  calculateAverage: function(array) {
    if (array.length === 0) return 0;
    return array.reduce((sum, value) => sum + value, 0) / array.length;
  },

  // 计算总里程（简化计算）
  calculateTotalDistance: function(speedHistory) {
    if (speedHistory.length < 2) return 0;
    
    let totalDistance = 0;
    for (let i = 1; i < speedHistory.length; i++) {
      const timeDiff = (speedHistory[i].timestamp - speedHistory[i-1].timestamp) / 1000; // 秒
      const avgSpeed = (speedHistory[i].speed + speedHistory[i-1].speed) / 2; // km/h
      const distance = (avgSpeed * timeDiff) / 3600; // km
      totalDistance += distance;
    }
    
    return totalDistance;
  },

  // 加载历史数据
  loadHistoricalData: function() {
    console.log('📊 加载历史电池数据');
    
    const endTime = new Date().toISOString();
    const startTime = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(); // 最近24小时

    Promise.all([
      influxdbApi.getHistoricalBattery(this.data.vehicleId, startTime, endTime, 100),
      influxdbApi.getBatteryStats(this.data.vehicleId, '24h')
    ]).then(([historyResult, statsResult]) => {
      if (historyResult.code === 200 && historyResult.data.length > 0) {
        console.log('📊 获取到历史电池数据:', historyResult.data.length, '条');
        
        // 处理历史数据
        const history = {
          battery: historyResult.data.map(item => ({
            level: item.level,
            voltage: item.voltage,
            timestamp: item.timestamp
          })),
          temperature: historyResult.data.map(item => ({
            temperature: item.temperature,
            timestamp: item.timestamp
          })),
          speed: historyResult.data.map(item => ({
            speed: item.speed || 0,
            timestamp: item.timestamp
          }))
        };

        this.setData({ historyData: history });
        this.updateStats();

        wx.showToast({
          title: `加载${historyResult.data.length}条历史记录`,
          icon: 'success',
          duration: 2000
        });
      }
    }).catch((error) => {
      console.error('获取历史数据失败:', error);
      wx.showToast({
        title: '获取历史数据失败',
        icon: 'none',
        duration: 2000
      });
    });
  },

  // 加载校准数据
  loadCalibrationData: function() {
    // 从本地存储加载校准数据
    const calibrationData = wx.getStorageSync('batteryCalibration') || {
      voltageOffset: 0,
      temperatureOffset: 0,
      isCalibrated: false
    };
    
    this.setData({ calibrationData });
  },

  // 保存校准数据
  saveCalibrationData: function() {
    wx.setStorageSync('batteryCalibration', this.data.calibrationData);
    
    wx.showToast({
      title: '校准数据已保存',
      icon: 'success',
      duration: 1500
    });
  },

  // 电压校准
  calibrateVoltage: function() {
    wx.showModal({
      title: '电压校准',
      content: '请输入实际电压值与显示电压值的差值（V）',
      editable: true,
      placeholderText: '例如：0.5',
      success: (res) => {
        if (res.confirm && res.content) {
          const offset = parseFloat(res.content);
          if (!isNaN(offset)) {
            this.setData({
              'calibrationData.voltageOffset': offset,
              'calibrationData.isCalibrated': true
            });
            this.saveCalibrationData();
          } else {
            wx.showToast({
              title: '请输入有效数值',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 温度校准
  calibrateTemperature: function() {
    wx.showModal({
      title: '温度校准',
      content: '请输入实际温度值与显示温度值的差值（°C）',
      editable: true,
      placeholderText: '例如：-2.0',
      success: (res) => {
        if (res.confirm && res.content) {
          const offset = parseFloat(res.content);
          if (!isNaN(offset)) {
            this.setData({
              'calibrationData.temperatureOffset': offset,
              'calibrationData.isCalibrated': true
            });
            this.saveCalibrationData();
          } else {
            wx.showToast({
              title: '请输入有效数值',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 切换实时跟踪状态
  toggleRealTimeTracking: function() {
    if (this.data.realTimeTracking) {
      this.stopRealTimeTracking();
      wx.showToast({
        title: '已停止实时跟踪',
        icon: 'success',
        duration: 1500
      });
    } else {
      this.startRealTimeTracking();
      wx.showToast({
        title: '已开始实时跟踪',
        icon: 'success',
        duration: 1500
      });
    }
  },

  // 刷新数据
  refreshData: function() {
    console.log('🔄 刷新电池数据');
    
    wx.showLoading({
      title: '刷新中...'
    });

    // 重新加载历史数据
    this.loadHistoricalData();
    
    // 获取最新实时数据
    influxdbApi.getVehicleBatteryInfo(this.data.vehicleId)
      .then((result) => {
        if (result.code === 200) {
          this.handleBatteryUpdate({
            data: result.data
          });
        }
      })
      .catch((error) => {
        console.error('获取实时数据失败:', error);
      })
      .finally(() => {
        wx.hideLoading();
        wx.showToast({
          title: '数据已刷新',
          icon: 'success',
          duration: 1500
        });
      });
  },



  // 更新连接状态
  updateConnectionStatus: function() {
    const status = influxdbApi.getConnectionStatus();
    
    this.setData({
      isConnected: status.isConnected
    });

    console.log('📊 InfluxDB连接状态:', status);
  },

  // 更新当前时间
  updateCurrentTime: function() {
    const now = new Date();
    this.setData({
      lastUpdateTime: this.formatTime(now.getTime())
    });
  },

  // 格式化时间
  formatTime: function(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  },

  // 页面卸载时清理资源
  onUnload: function() {
    console.log('页面卸载，清理电池管理连接');
    this.stopRealTimeTracking();
  }
});
