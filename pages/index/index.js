// index.js
const defaultAvatarUrl = 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3RqJCJ1AK2dQagdusBZg/0'

// 导入API模块
import { VehicleAPI } from '../../api/index.js';
import InfluxDBApi from '../../api/influxdbApi.js';
import { getApiBaseUrl, getWsBaseUrl, isDevelopment } from '../../api/config.js';
import { checkPageLoginStatus } from '../../utils/auth.js';

const VehicleController = require('../../utils/vehicleController.js');
const WebSocketListener = require('../../utils/websocketListener.js');

Page({
  data: {
    hasLogin: false,
    userInfo: null,
    phoneNumber: '',
    vehicleId: "862225078009800",
    batteryPercentage: "100%",
    isOnline: true,
    isLocked: true,
    lastUpdateTime: "2025-03-01 10:02",
    location: {
      name: "武汉理工大学创新创业园",
      longitude: 114.338298,
      latitude: 30.509956
    },
    // 地图中心点坐标（用于自动居中显示标记）
    latitude: 30.509956,
    longitude: 114.338298,
    // 地图样式ID（可选值：'normal', 'light', 'dark', 'fresh' 或自定义样式ID）
    // 如需使用自定义样式，请在腾讯地图开放平台创建样式后，将样式ID填入此处
    // 留空或设置为 null 使用默认样式，不设置 layer-style 属性
    mapStyleId: null, // null 或 '' 使用默认样式，或填入样式ID如：'fresh', 'light' 等
    markers: [{
      id: 1,
      longitude: 114.338298,
      latitude: 30.509956,
      width: 40,
      height: 40,
      callout: {
        content: '武汉理工大学创新创业园',
        color: '#ffffff',
        fontSize: 12,
        borderRadius: 5,
        padding: 5,
        display: 'ALWAYS',
        bgColor: '#ff3b30'
      }
    }],
    motto: 'Hello World',
    userInfo: {
      avatarUrl: defaultAvatarUrl,
      nickName: '',
    },
    hasUserInfo: false,
    canIUseGetUserProfile: wx.canIUse('getUserProfile'),
    canIUseNicknameComp: wx.canIUse('input.type.nickname'),
    currentTime: '',
    slideDistance: 0,
    isStarting: false,
    maxSlideDistance: 300, // 假设最大滑动距离为300rpx，请根据实际情况调整
    showSuccessPopup: false,
    vehicleName: '武汉LC008',
    // 添加API配置信息
    apiConfig: {
      baseUrl: getApiBaseUrl(),
      wsBaseUrl: getWsBaseUrl(),
      isDevelopment: isDevelopment()
    },
    // 新增：按钮状态控制
    buttonText: '启动',
    buttonIcon: '/assets/icons/power.png',
    showUnlockSuccess: false,
    unlockSuccessTimer: null,
    // 新增：滑动方向控制
    isLocked: true, // 初始状态为锁定
    slideDirection: 'right', // 滑动方向：right为向右滑动开锁，left为向左滑动关锁
    
    // 新增：支持VehicleController的UI状态切换
    isUnlocked: false,
    showUnlockButton: true,
    showLockButton: false,
    buttonAction: 'unlock', // 当前按钮动作：unlock 或 lock
    
    // 新增：寻车相关状态
    isFindingVehicle: false, // 是否正在寻车
    findStatus: 'idle', // 寻车状态：idle, finding, success, error
    findMessage: '', // 寻车状态消息
    findCommandId: null, // 寻车命令ID
    findTimeoutTimer: null, // 寻车超时定时器
    
    // 新增：VOUT状态相关
    voutStatus: 'OFF', // VOUT状态：ON表示车辆开启，OFF表示车辆关闭
    hardwareLockStatus: true, // 硬件锁状态，与VOUT状态同步
    voutCheckTimer: null, // VOUT状态检查定时器
    isVoutChecking: false // 是否正在检查VOUT状态
  },

  onLoad: function() {
    // 页面加载时初始化时间
    this.updateCurrentTime();
    
    // 初始化地图
    this.initMap();
    
    // 初始化车辆数据
    this.initVehicleData();
    
    // 初始化VehicleController
    this.initVehicleController();
    
    // 建立全局WebSocket连接和永久订阅
    this.initGlobalWebSocket();
    
    // 初始化VOUT状态检查
    this.initVOUTStatusCheck();
    
    // 开发环境显示配置信息
    if (isDevelopment()) {
      console.log('当前API配置:', {
        baseUrl: getApiBaseUrl(),
        wsBaseUrl: getWsBaseUrl(),
        isDevelopment: isDevelopment()
      });
    }
  },

  onShow: function() {
    // 页面显示时检查登录状态
    checkPageLoginStatus(this);
    
    // 页面显示时更新时间
    this.updateCurrentTime();
    
    // 重新加载车辆数据以确保显示最新名称
    this.initVehicleData();
    
    // 检查VOUT状态
    this.checkVOUTStatus();
  },

  onUnload: function() {
    // 清理VehicleController
    if (this.vehicleController) {
      this.vehicleController.disconnect();
      this.vehicleController = null;
    }
    
    // 清理全局WebSocket连接
    if (this.globalSocket) {
      this.globalSocket.close();
      this.globalSocket = null;
    }
    
    // 清理寻车相关资源
    if (this.findSocket) {
      this.findSocket.close();
      this.findSocket = null;
    }
    
    // 清除寻车超时定时器
    if (this.data.findTimeoutTimer) {
      clearTimeout(this.data.findTimeoutTimer);
      this.data.findTimeoutTimer = null;
    }
    
    // 清理开关锁相关资源
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    
    // 清除开锁超时定时器
    if (this.data.unlockTimeoutTimer) {
      clearTimeout(this.data.unlockTimeoutTimer);
      this.data.unlockTimeoutTimer = null;
    }
    
    // 清除VOUT状态检查定时器
    if (this.data.voutCheckTimer) {
      clearInterval(this.data.voutCheckTimer);
      this.data.voutCheckTimer = null;
    }
    
    console.log('页面卸载，资源清理完成');
  },

  // 初始化车辆数据
  initVehicleData: function() {
    const app = getApp();
    
    // 获取当前车辆信息
    const currentVehicle = app.globalData.currentVehicle || wx.getStorageSync('currentVehicle');
    
    if (currentVehicle) {
      this.setData({
        vehicleId: currentVehicle.id,
        vehicleName: currentVehicle.name,
        isOnline: currentVehicle.isOnline || true,
        isLocked: currentVehicle.isLocked || true,
        batteryPercentage: currentVehicle.battery ? currentVehicle.battery + "%" : "100%"
      });
    }
  },
  
  // 新增：初始化VehicleController
  initVehicleController: function() {
    console.log('🚀 初始化VehicleController...');
    
    // 创建VehicleController实例
    this.vehicleController = new VehicleController(this.data.vehicleId);
    
    // 将VehicleController实例存储到页面数据中，供其他方法访问
    this.setData({
      vehicleController: this.vehicleController
    });
    
    console.log('✅ VehicleController初始化完成');
  },

  // 新增：初始化全局WebSocket连接和永久订阅
  initGlobalWebSocket: function() {
    console.log('🌐 初始化全局WebSocket连接...');
    
    // 如果已有连接，先关闭
    if (this.globalSocket) {
      this.globalSocket.close();
    }

    const wsUrl = this.data.apiConfig.wsBaseUrl;
    console.log('建立全局WebSocket连接:', wsUrl);

    this.globalSocket = wx.connectSocket({
      url: wsUrl,
      header: {
        'Authorization': `Bearer ${wx.getStorageSync('token')}`
      },
      success: () => {
        console.log('全局WebSocket连接请求已发送');
      },
      fail: (err) => {
        console.error('全局WebSocket连接失败:', err);
      }
    });

    this.globalSocket.onOpen(() => {
      console.log('🌐 全局WebSocket连接已建立');
      
      // 建立永久订阅，订阅所有车辆命令
      this.subscribeToAllCommands();
    });

    this.globalSocket.onError((err) => {
      console.error('全局WebSocket连接错误:', err);
      // WebSocket连接失败不影响主要功能，只记录错误
      // 不显示错误提示，避免干扰用户
    });

    this.globalSocket.onClose(() => {
      console.log('🌐 全局WebSocket连接已关闭');
    });

    this.globalSocket.onMessage(res => {
      try {
        const data = JSON.parse(res.data);
        console.log('🌐 收到全局WebSocket消息:', data);
        
        // 根据消息类型分发处理
        this.handleGlobalWebSocketMessage(data);
      } catch (e) {
        console.error('全局WebSocket消息解析失败:', e);
      }
    });
  },

  // 新增：订阅所有车辆命令
  subscribeToAllCommands: function() {
    if (!this.globalSocket) {
      console.error('全局WebSocket连接不存在');
      return;
    }

    const clientId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const vehicleId = this.data.vehicleId;
    
    // 订阅所有可能的命令
    const commands = ['OPENVEHICLE', 'CLOSEVEHICLE', 'FINDVECHICLE', 'FINDNFC', 'ADDNFC', 'DELNFC', 'QUENFC'];
    
    commands.forEach(command => {
      const subscribeMessage = {
        type: 'subscribe_response',
        commandId: command,
        vehicleId: vehicleId,
        clientId: clientId,
        permanent: true // 标记为永久订阅
      };
      
      console.log(`📡 订阅命令 ${command}:`, subscribeMessage);
      
      this.globalSocket.send({
        data: JSON.stringify(subscribeMessage),
        success: () => {
          console.log(`✅ 命令 ${command} 订阅成功`);
        },
        fail: (err) => {
          console.error(`❌ 命令 ${command} 订阅失败:`, err);
        }
      });
    });
  },

  // 新增：处理全局WebSocket消息
  handleGlobalWebSocketMessage: function(data) {
    // 处理连接确认消息
    if (data.type === 'connection') {
      console.log('📡 收到连接确认:', data.message);
      return;
    }
    
    // 处理订阅确认消息
    if (data.type === 'subscribed') {
      console.log('📡 收到订阅确认:', data.message);
      return;
    }
    
    // 处理硬件响应消息
    if (data.type === 'hardware_response') {
      console.log('🔧 首页：收到硬件响应:', data);
      
      // 根据命令类型分发处理
      switch (data.commandId) {
        case 'OPENVEHICLE':
          console.log('🔓 首页：检测到开锁命令响应，准备更新UI');
          this.handleUnlockResponse(data);
          break;
        case 'CLOSEVEHICLE':
          console.log('🔒 首页：检测到关锁命令响应，准备更新UI');
          this.handleLockResponse(data);
          break;
        case 'FINDVECHICLE':
          this._handleFindVehicleResponse(data);
          break;
        case 'FINDNFC':
          this.handleFindNFCResponse(data);
          break;
        case 'ADDNFC':
          this.handleAddNFCResponse(data);
          break;
        case 'DELNFC':
          this.handleDeleteNFCResponse(data);
          break;
        case 'QUENFC':
          this.handleQueryNFCResponse(data);
          break;
        default:
          // 检查是否是开锁/关锁相关的命令（可能来自NFC刷卡）
          if (data.response) {
            const response = data.response;
            const command = response.command || response.hardwareData?.command;
            if (command === 'OPENVEHICLE' || command === 'OPEN') {
              console.log('🔓 首页：检测到NFC开锁响应（通过command字段），准备更新UI');
              this.handleUnlockResponse(data);
            } else if (command === 'CLOSEVEHICLE' || command === 'CLOSE') {
              console.log('🔒 首页：检测到NFC关锁响应（通过command字段），准备更新UI');
              this.handleLockResponse(data);
            } else {
              console.log('⚠️ 首页：未知命令类型:', data.commandId, 'command字段:', command);
            }
          } else {
            console.log('⚠️ 首页：未知命令类型:', data.commandId);
          }
      }
    }
  },

  // 新增：处理开锁响应（包括NFC开锁）
  handleUnlockResponse: function(data) {
    console.log('🔓 首页：处理开锁响应（可能来自NFC或滑动）:', data);
    
    const response = data.response || {};
    const isSuccess = response.success === true || 
                     response.result === 'success' ||
                     (response.hardwareData && response.hardwareData.result === 'success');
    
    console.log('🔍 开锁响应检查:', {
      success: response.success,
      result: response.result,
      hardwareData: response.hardwareData,
      isSuccess: isSuccess,
      commandId: data.commandId,
      vehicleId: data.vehicleId
    });
    
    if (isSuccess) {
      console.log('✅ 开锁成功（来源：' + (data.commandId || '未知') + '），更新UI状态');
      this._showUnlockSuccess();
    } else {
      console.log('❌ 开锁失败，显示失败提示');
      this._showUnlockFailed();
      this.setData({ isLocked: true }); // 恢复锁状态
    }
  },

  // 新增：处理关锁响应（包括NFC关锁）
  handleLockResponse: function(data) {
    console.log('🔒 首页：处理关锁响应（可能来自NFC或点击）:', data);
    
    const response = data.response || {};
    const isSuccess = response.success === true || 
                     response.result === 'success' ||
                     (response.hardwareData && response.hardwareData.result === 'success');
    
    console.log('🔍 关锁响应检查:', {
      success: response.success,
      result: response.result,
      hardwareData: response.hardwareData,
      isSuccess: isSuccess,
      commandId: data.commandId,
      vehicleId: data.vehicleId
    });
    
    if (isSuccess) {
      console.log('✅ 关锁成功（来源：' + (data.commandId || '未知') + '），更新UI状态');
      this._showLockSuccess();
    } else {
      console.log('❌ 关锁失败，显示失败提示');
      this._showLockFailed();
      this.setData({ isLocked: false }); // 恢复开锁状态
    }
  },

  // 新增：处理寻找NFC响应
  handleFindNFCResponse: function(data) {
    console.log('🔍 处理寻找NFC响应:', data);
    
    if (data.response && data.response.success) {
      console.log('✅ 寻找NFC成功');
      
      // 通知NFC管理页面
      if (typeof this.onFindNFCSuccess === 'function') {
        this.onFindNFCSuccess(data);
      }
      
      // 显示成功提示
      wx.showToast({
        title: 'NFC卡检测成功',
        icon: 'success',
        duration: 2000
      });
    } else {
      console.log('❌ 寻找NFC失败');
      
      // 通知NFC管理页面
      if (typeof this.onFindNFCFailed === 'function') {
        this.onFindNFCFailed(data);
      }
      
      // 显示失败提示
      wx.showToast({
        title: 'NFC卡检测失败',
        icon: 'error',
        duration: 2000
      });
    }
  },

  // 新增：处理添加NFC响应
  handleAddNFCResponse: function(data) {
    console.log('➕ 处理添加NFC响应:', data);
    
    if (data.response && data.response.success) {
      console.log('✅ 添加NFC成功');
      
      // 通知NFC管理页面
      if (typeof this.onAddNFCSuccess === 'function') {
        this.onAddNFCSuccess(data);
      }
      
      // 显示成功提示
      wx.showToast({
        title: 'NFC卡添加成功',
        icon: 'success',
        duration: 2000
      });
    } else {
      console.log('❌ 添加NFC失败');
      
      // 通知NFC管理页面
      if (typeof this.onAddNFCFailed === 'function') {
        this.onAddNFCFailed(data);
      }
      
      // 显示失败提示
      wx.showToast({
        title: 'NFC卡添加失败',
        icon: 'error',
        duration: 2000
      });
    }
  },

  // 新增：处理删除NFC响应
  handleDeleteNFCResponse: function(data) {
    console.log('🗑️ 处理删除NFC响应:', data);
    
    if (data.response && data.response.success) {
      console.log('✅ 删除NFC成功');
      
      // 通知NFC管理页面
      if (typeof this.onDeleteNFCSuccess === 'function') {
        this.onDeleteNFCSuccess(data);
      }
      
      // 显示成功提示
      wx.showToast({
        title: 'NFC卡删除成功',
        icon: 'success',
        duration: 2000
      });
    } else {
      console.log('❌ 删除NFC失败');
      
      // 通知NFC管理页面
      if (typeof this.onDeleteNFCFailed === 'function') {
        this.onDeleteNFCFailed(data);
      }
      
      // 显示失败提示
      wx.showToast({
        title: 'NFC卡删除失败',
        icon: 'error',
        duration: 2000
      });
    }
  },

  // 新增：处理查询NFC响应
  handleQueryNFCResponse: function(data) {
    console.log('📋 处理查询NFC响应:', data);
    
    if (data.response && data.response.success) {
      console.log('✅ 查询NFC成功');
      
      // 通知NFC管理页面
      if (typeof this.onQueryNFCSuccess === 'function') {
        this.onQueryNFCSuccess(data);
      }
      
      // 显示成功提示
      wx.showToast({
        title: 'NFC卡查询成功',
        icon: 'success',
        duration: 2000
      });
    } else {
      console.log('❌ 查询NFC失败');
      
      // 通知NFC管理页面
      if (typeof this.onQueryNFCFailed === 'function') {
        this.onQueryNFCFailed(data);
      }
      
      // 显示失败提示
      wx.showToast({
        title: 'NFC卡查询失败',
        icon: 'error',
        duration: 2000
      });
    }
  },

  // 更新当前时间
  updateCurrentTime: function() {
    const now = new Date();
    const formattedTime = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
    
    this.setData({
      currentTime: formattedTime
    });
  },
  
  // 初始化地图
  initMap: function() {
    // 先尝试获取真实位置，如果失败则使用默认位置
    this.getCurrentLocation();
    this.updateCurrentTime();
  },
  
  // 刷新地图和时间
  refreshMapAndTime: function() {
    wx.showLoading({
      title: '正在刷新...',
    });
    
    // 使用静态数据刷新地图和时间
    this.initMap();
    this.updateCurrentTime();
    
    setTimeout(() => {
      wx.hideLoading();
      wx.showToast({
        title: '刷新成功',
        icon: 'success',
        duration: 1500
      });
    }, 1000);
  },

  // 获取当前位置
  getCurrentLocation: function() {
    // 先检查位置权限
    wx.getSetting({
      success: (res) => {
        if (res.authSetting['scope.userLocation'] === false) {
          // 用户拒绝了位置权限，使用默认位置
          console.log('位置权限被拒绝，使用默认位置');
          this.useDefaultLocation();
          return;
        }
        
        // 有权限或未设置，尝试获取真实位置
        wx.getLocation({
          type: 'gcj02', // 使用GCJ-02坐标系（火星坐标）
          isHighAccuracy: true, // 启用高精度定位
          highAccuracyExpireTime: 5000, // 高精度定位超时时间
          success: (locationRes) => {
            console.log('✅ 获取到真实位置:', locationRes);
            
            // 验证坐标有效性
            if (this.isValidCoordinate(locationRes.latitude, locationRes.longitude)) {
              // 使用真实位置，同时更新地图中心点
              this.setData({
                'location.latitude': locationRes.latitude,
                'location.longitude': locationRes.longitude,
                'location.name': '当前位置',
                'location.address': '正在获取地址...',
                // 同时更新地图中心点，使标记居中显示
                latitude: locationRes.latitude,
                longitude: locationRes.longitude,
                markers: [{
                  id: 1,
                  latitude: locationRes.latitude,
                  longitude: locationRes.longitude,
                  width: 40,
                  height: 40,
                  callout: {
                    content: '我的位置',
                    color: '#ffffff',
                    fontSize: 12,
                    borderRadius: 5,
                    padding: 5,
                    display: 'ALWAYS',
                    bgColor: '#007AFF'
                  }
                }]
              });
              
              // 逆地理编码获取地址
              this.reverseGeocode(locationRes.latitude, locationRes.longitude);
            } else {
              console.warn('⚠️ 获取到的位置坐标无效，使用默认位置');
              this.useDefaultLocation();
            }
          },
          fail: (error) => {
            console.error('❌ 获取位置失败:', error);
            // 获取位置失败，使用默认位置
            this.useDefaultLocation();
          }
        });
      },
      fail: () => {
        // 检查权限失败，使用默认位置
        this.useDefaultLocation();
      }
    });
  },
  
  // 使用默认位置
  useDefaultLocation: function() {
    const locationInfo = {
      name: "武汉理工大学创新创业园",
      address: "湖北省武汉市洪山区珞狮路122号武汉理工大学创新创业园",
      latitude: 30.509956,
      longitude: 114.338298
    };
    
    this.setData({
      'location.name': locationInfo.name,
      'location.address': locationInfo.address,
      'location.latitude': locationInfo.latitude,
      'location.longitude': locationInfo.longitude,
      // 同时更新地图中心点，使标记居中显示
      latitude: locationInfo.latitude,
      longitude: locationInfo.longitude,
      markers: [{
        id: 1,
        latitude: locationInfo.latitude,
        longitude: locationInfo.longitude,
        width: 40,
        height: 40,
        callout: {
          content: '武汉理工大学创新创业园',
          color: '#ffffff',
          fontSize: 12,
          borderRadius: 5,
          padding: 5,
          display: 'ALWAYS',
          bgColor: '#ff3b30'
        }
      }]
    });
    
    wx.showToast({
      title: '位置已更新',
      icon: 'success',
      duration: 1500
    });
  },
  
  // 验证坐标有效性
  isValidCoordinate: function(latitude, longitude) {
    // 检查坐标是否在有效范围内
    // 纬度范围：-90 到 90
    // 经度范围：-180 到 180
    if (typeof latitude !== 'number' || typeof longitude !== 'number') {
      return false;
    }
    if (isNaN(latitude) || isNaN(longitude)) {
      return false;
    }
    if (latitude < -90 || latitude > 90) {
      return false;
    }
    if (longitude < -180 || longitude > 180) {
      return false;
    }
    // 检查是否为0,0（可能是无效坐标）
    if (latitude === 0 && longitude === 0) {
      return false;
    }
    return true;
  },
  
  // 逆地理编码（根据坐标获取地址）
  reverseGeocode: function(latitude, longitude) {
    // 注意：需要配置腾讯地图API Key才能使用逆地理编码
    // 如果没有API Key，可以跳过此功能或使用其他地图服务
    console.log('逆地理编码:', latitude, longitude);
    
    // 暂时只显示坐标，如果需要完整地址，需要配置腾讯地图API Key
    this.setData({
      'location.address': `纬度: ${latitude.toFixed(6)}, 经度: ${longitude.toFixed(6)}`
    });
    
    // 如果需要使用腾讯地图逆地理编码，取消下面的注释并配置API Key
    /*
    wx.request({
      url: 'https://apis.map.qq.com/ws/geocoder/v1/',
      method: 'GET',
      data: {
        location: `${latitude},${longitude}`,
        key: 'YOUR_TENCENT_MAP_KEY', // 需要替换为实际的腾讯地图API Key
        get_poi: 1
      },
      success: (res) => {
        if (res.data && res.data.status === 0 && res.data.result) {
          const result = res.data.result;
          this.setData({
            'location.name': result.formatted_addresses?.recommend || '当前位置',
            'location.address': result.formatted_addresses?.rough || result.address || '地址获取中...'
          });
        } else {
          this.setData({
            'location.address': `纬度: ${latitude.toFixed(6)}, 经度: ${longitude.toFixed(6)}`
          });
        }
      },
      fail: (error) => {
        console.error('逆地理编码失败:', error);
        this.setData({
          'location.address': `纬度: ${latitude.toFixed(6)}, 经度: ${longitude.toFixed(6)}`
        });
      }
    });
    */
  },

  // 寻找车辆
  findVehicle: function() {
    // 检查是否正在寻车
    if (this.data.isFindingVehicle) {
      wx.showToast({
        title: '正在寻车中，请稍候',
        icon: 'none'
      });
      return;
    }

    // 显示加载提示
    wx.showLoading({
      title: '正在寻找车辆...',
      mask: true
    });

    // 直接发送寻车请求，全局WebSocket已经订阅了所有命令
    console.log('发送寻车请求:', {
      vehicleId: this.data.vehicleId,
      timeout: 30,
      apiUrl: this.data.apiConfig.baseUrl
    });

    VehicleAPI.findVehicle(this.data.vehicleId, 30).then(res => {
      wx.hideLoading();
      console.log('寻车请求响应:', res);
      
      if (res.code === 200) {
        // 保存命令ID用于后续状态查询
        this.data.findCommandId = res.data.command_id;
        
        // 不再需要发送订阅消息，全局连接已经订阅了所有命令
        console.log('✅ 寻车指令已发送，等待硬件响应...');
        
        // 设置寻车状态
        this.setData({
          isFindingVehicle: true,
          findStatus: 'finding',
          findMessage: '寻车指令已发送，车辆将发出声音...'
        });
        
        wx.showToast({
          title: '寻车指令已发送',
          icon: 'success',
          duration: 2000
        });
        
        // 设置寻车超时
        this._setFindVehicleTimeout();
      } else {
        wx.showToast({
          title: res.message || '寻车失败',
          icon: 'none',
          duration: 2000
        });
      }
    }).catch(err => {
      console.error('寻车请求失败:', err);
      wx.hideLoading();
      wx.showToast({
        title: '网络请求失败',
        icon: 'none',
        duration: 2000
      });
    });
  },

  // 为寻车建立WebSocket连接
  _setupWebSocketForFind: function() {
    return new Promise((resolve, reject) => {
      if (this.findSocket) {
        this.findSocket.close();
      }

      const wsUrl = this.data.apiConfig.wsBaseUrl;
      console.log('建立寻车WebSocket连接:', wsUrl);

      this.findSocket = wx.connectSocket({
        url: wsUrl,
        header: {
          'Authorization': `Bearer ${wx.getStorageSync('token')}`
        },
        success: () => {
          console.log('寻车WebSocket连接请求已发送');
        },
        fail: (err) => {
          console.error('寻车WebSocket连接请求失败:', err);
          reject(new Error('WebSocket连接失败'));
        }
      });

      this.findSocket.onOpen(() => {
        console.log('寻车WebSocket连接已建立');
        resolve(); // WebSocket连接建立成功
      });

      this.findSocket.onError((err) => {
        console.error('寻车WebSocket连接失败:', err);
        reject(new Error('WebSocket连接失败'));
      });

      this.findSocket.onClose(() => {
        console.log('寻车WebSocket连接已关闭');
      });

      this.findSocket.onMessage(res => {
        try {
          const data = JSON.parse(res.data);
          console.log('收到寻车WebSocket消息:', data);
          
          // 处理硬件响应消息
          if (data.type === 'hardware_response' && data.commandId === 'FINDVECHICLE') {
            console.log('🔍 收到寻车硬件响应:', data.response);
            this._handleFindVehicleResponse(data);
          }
          // 处理其他类型的消息（连接成功、订阅成功等）
          else if (data.type === 'connection' || data.type === 'subscribed') {
            console.log('📡 收到系统消息:', data.message);
          }
        } catch (e) {
          console.error('寻车消息解析失败:', e);
        }
      });
    });
  },

  // 发送寻车订阅消息
  _sendFindVehicleSubscription: function(commandId) {
    if (!this.findSocket) {
      console.error('寻车WebSocket连接不存在');
      return;
    }

    const clientId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const subscribeMessage = {
      type: 'subscribe_response',
      commandId: 'FINDVECHICLE', // 寻车命令ID
      vehicleId: this.data.vehicleId,
      command_id: commandId, // 保留原始命令ID用于匹配响应
      clientId: clientId // 添加客户端ID
    };
    
    console.log('寻车订阅消息:', subscribeMessage);
    
    this.findSocket.send({
      data: JSON.stringify(subscribeMessage),
      success: () => {
        console.log('寻车订阅消息发送成功，客户端ID:', clientId);
      },
      fail: (err) => {
        console.error('寻车订阅消息发送失败:', err);
      }
    });
  },

  // 处理寻车响应
  _handleFindVehicleResponse: function(data) {
    console.log('🔍 处理寻车响应:', data);
    
    // 重置寻车状态
    this.setData({
      isFindingVehicle: false
    });
    
    // 关闭寻车WebSocket连接
    if (this.findSocket) {
      this.findSocket.close();
      this.findSocket = null;
    }
    
    // 清除超时定时器
    if (this.data.findTimeoutTimer) {
      clearTimeout(this.data.findTimeoutTimer);
      this.data.findTimeoutTimer = null;
    }
    
    // 检查硬件响应是否成功
    if (data.response && data.response.success) {
      console.log('✅ 寻车成功');
      
      this.setData({
        findStatus: 'success',
        findMessage: '已找到车辆！'
      });
      
      // 显示成功弹窗
      wx.showModal({
        title: '寻车成功',
        content: '已找到车辆！车辆已发出声音提示。',
        showCancel: false,
        confirmText: '知道了'
      });
      
    } else {
      console.log('❌ 寻车失败');
      
      const errorMsg = data.response?.message || data.message || data.error || '寻车失败';
      
      this.setData({
        findStatus: 'error',
        findMessage: '寻车失败: ' + errorMsg
      });
      
      wx.showToast({
        title: '寻车失败: ' + errorMsg,
        icon: 'error',
        duration: 3000
      });
    }
  },

  // 处理寻车错误
  _handleFindVehicleError: function(errorMsg) {
    console.log('❌ 寻车错误:', errorMsg);
    
    this.setData({
      isFindingVehicle: false,
      findStatus: 'error',
      findMessage: '寻车失败: ' + errorMsg
    });
    
    // 清除超时定时器
    if (this.data.findTimeoutTimer) {
      clearTimeout(this.data.findTimeoutTimer);
      this.data.findTimeoutTimer = null;
    }
    
    wx.showToast({
      title: '寻车失败: ' + errorMsg,
      icon: 'error',
      duration: 3000
    });
  },

  // 设置寻车超时
  _setFindVehicleTimeout: function() {
    // 30秒后自动超时
    this.data.findTimeoutTimer = setTimeout(() => {
      console.log('⏰ 寻车超时');
      this._handleFindVehicleError('寻车超时，请检查车辆状态');
    }, 30000);
  },

  // 检查寻车状态
  _checkFindVehicleStatus: function(commandId) {
    // 可选：通过WebSocket或轮询检查寻车状态
    console.log('寻车命令ID:', commandId);
    
    // 这里可以添加状态检查逻辑
    // 例如：通过WebSocket监听寻车结果
    // 或者定时轮询API检查状态
  },

  // NFC管理
  manageNFC: function() {
    wx.showToast({
      title: '正在打开NFC...',
      icon: 'loading'
    });
    
    // 检查设备是否支持NFC
    wx.getHCEState({
      success: function(res) {
        wx.navigateTo({
          url: '/pages/nfc/nfc'
        });
      },
      fail: function() {
        wx.showModal({
          title: '提示',
          content: '您的设备不支持NFC功能',
          showCancel: false
        });
      }
    });
  },

  // 分享车辆
  shareVehicle: function() {
    wx.showModal({
      title: '提示',
      content: '分享功能暂未获得授权，敬请期待',
      showCancel: false,
      confirmText: '我知道了',
      success: function(res) {
        if (res.confirm) {
          console.log('用户点击确定');
        }
      }
    });
  },

  // 车辆配置
  configVehicle: function() {
    console.log("点击了车辆配置按钮");
    wx.navigateTo({
      url: '/pages/vehicle_info/vehicle_info?vehicleId=' + this.data.vehicleId
    });
  },

  // 开始滑动
  startSlide(e) {
    console.log('开始滑动')
    this.startX = e.touches[0].clientX
    this.setData({
      isStarting: true,
      slideDistance: 0
    })
  },
  
  // 滑动中
  moveSlide(e) {
    if (!this.data.isStarting) return
    
    let moveX = e.touches[0].clientX - this.startX
    
    // 锁定状态：只能向右滑动开锁
    if (moveX < 0) moveX = 0
    if (moveX > this.data.maxSlideDistance) moveX = this.data.maxSlideDistance
    
    console.log('滑动距离：', moveX)
    this.setData({
      slideDistance: moveX
    })
  },
  
  // 结束滑动
  endSlide(e) {
    if (!this.data.isStarting) return
    
    console.log('结束滑动，距离：', this.data.slideDistance)
    
    this.setData({
      isStarting: false
    })
    
    // 只有锁定状态才能滑动开锁（阈值：140rpx）
    if (this.data.slideDistance >= 140) {
      console.log('达到开锁阈值，准备发送开锁请求')
      this.unlockVehicle()
    } else {
      console.log('未达到开锁阈值，重置滑块')
      this.setData({
        slideDistance: 0
      })
    }
  },

  // 新增：根据当前状态处理按钮点击
  handleButtonClick: function() {
    console.log('🔘 按钮点击，当前状态:', this.data.buttonAction);
    
    if (this.data.buttonAction === 'unlock') {
      // 当前是开锁状态，执行滑动开锁
      this.unlockVehicle();
    } else if (this.data.buttonAction === 'lock') {
      // 当前是关锁状态，执行点击关锁
      this.lockVehicle();
    }
  },
  
  // 发送开锁请求 - 使用新的API模块
  unlockVehicle: function() {
    // 显示加载提示
    wx.showLoading({
      title: '正在开锁...',
      mask: true
    })

    // 获取当前位置信息
    const currentLocation = {
      latitude: this.data.location.latitude,
      longitude: this.data.location.longitude
    };

    console.log('发送开锁请求:', {
      vehicleId: this.data.vehicleId,
      location: currentLocation,
      apiUrl: this.data.apiConfig.baseUrl
    });

    // 使用VehicleAPI模块发送开锁请求
    VehicleAPI.unlockVehicle(
      this.data.vehicleId,
      currentLocation.latitude,
      currentLocation.longitude
    ).then(res => {
      wx.hideLoading();
      console.log('开锁请求响应:', res);
      
      if (res.code === 200) {
        this.data.commandId = res.data.command_id;
        this._setupWebSocket();
        this.setData({ 
          status: '指令发送中...',
          slideDistance: 0  // 重置滑动距离，但保持锁定状态
        });
        
        // 显示临时提示
        wx.showToast({
          title: '开锁指令已发送',
          icon: 'success'
        });
      } else {
        this.setData({
          slideDistance: 0,
          isLocked: true,
          buttonText: '启动',
          buttonIcon: '/assets/icons/power.png',
          status: '开锁失败'
        });
        wx.showToast({
          title: res.message || '开锁失败',
          icon: 'none'
        });
      }
    }).catch(err => {
      console.error('开锁请求失败:', err);
      wx.hideLoading();
      this.setData({
        slideDistance: 0,
        isLocked: true,
        buttonText: '启动',
        buttonIcon: '/assets/icons/power.png',
        status: '网络请求失败'
      });
      wx.showToast({
        title: '网络请求失败',
        icon: 'none'
      });
    });
  },
  
  // 新增：发送关锁请求
  lockVehicle: function() {
    // 显示加载提示
    wx.showLoading({
      title: '正在关锁...',
      mask: true
    })

    // 获取当前位置信息
    const currentLocation = {
      latitude: this.data.location.latitude,
      longitude: this.data.location.longitude
    };

    console.log('发送关锁请求:', {
      vehicleId: this.data.vehicleId,
      location: currentLocation,
      apiUrl: this.data.apiConfig.baseUrl
    });

    // 使用VehicleAPI模块发送关锁请求
    VehicleAPI.lockVehicle(
      this.data.vehicleId,
      currentLocation.latitude,
      currentLocation.longitude
    ).then(res => {
      wx.hideLoading();
      console.log('关锁请求响应:', res);
      
      if (res.code === 200) {
        this.data.commandId = res.data.command_id;
        // 不再需要建立WebSocket连接，全局连接已经订阅了所有命令
        console.log('✅ 关锁指令已发送，等待硬件响应...');
        this.setData({ 
          status: '指令发送中...'
        });
        
        // 显示临时提示
        wx.showToast({
          title: '关锁指令已发送',
          icon: 'success'
        });
      } else {
        this.setData({
          isLocked: false,
          buttonText: '关锁',
          buttonIcon: '/assets/icons/lock.png',
          status: '关锁失败'
        });
        wx.showToast({
          title: res.message || '关锁失败',
          icon: 'none'
        });
      }
    }).catch(err => {
      console.error('关锁请求失败:', err);
      wx.hideLoading();
      this.setData({
        isLocked: false,
        buttonText: '关锁',
        buttonIcon: '/assets/icons/lock.png',
        status: '网络请求失败'
      });
      wx.showToast({
        title: '网络请求失败',
        icon: 'none'
      });
    });
  },

  // 建立WebSocket连接 - 使用新的配置
  _setupWebSocket: function() {
    if (this.socket) {
      this.socket.close();
    }

    const wsUrl = this.data.apiConfig.wsBaseUrl;
    console.log('建立WebSocket连接:', wsUrl);

    // 修复：正确使用wx.connectSocket
    this.socket = wx.connectSocket({
      url: wsUrl,
      header: {
        'Authorization': `Bearer ${wx.getStorageSync('token')}`
      },
      success: () => {
        console.log('WebSocket连接请求已发送');
      },
      fail: (err) => {
        console.error('WebSocket连接请求失败:', err);
        wx.showToast({
          title: 'WebSocket连接失败',
          icon: 'none'
        });
      }
    });

    // 添加连接事件处理
    this.socket.onOpen(() => {
      console.log('WebSocket连接已建立');
      // 发送订阅消息 - 开锁命令
      this.socket.send({
        data: JSON.stringify({
          type: 'subscribe_response',
          commandId: 'OPENVEHICLE', // 开锁命令ID
          vehicleId: this.data.vehicleId,
          command_id: this.data.commandId, // 保留原始命令ID用于匹配响应
          clientId: 'client_1753255977940_e0r4vjvl9' // 添加客户端ID
        }),
        success: () => {
          console.log('开锁订阅消息发送成功');
        },
        fail: (err) => {
          console.error('开锁订阅消息发送失败:', err);
        }
      });
    });

    this.socket.onError((err) => {
      console.error('WebSocket连接失败:', err);
      wx.showToast({
        title: 'WebSocket连接失败',
        icon: 'none'
      });
    });

    this.socket.onClose(() => {
      console.log('WebSocket连接已关闭');
    });

    this.socket.onMessage(res => {
      try {
        const data = JSON.parse(res.data);
        console.log('收到WebSocket消息:', data);
        
        // 匹配当前命令ID的状态
        if (data.command_id === this.data.commandId) {
          this.setData({ status: data.message });
          if (data.status === 'success') {
            this._showUnlockSuccess();
          } else if (data.status === 'failed') {
            this._showUnlockFailed();
            this.setData({ isLocked: true }); // 恢复锁状态
          }
        }
      } catch (e) {
        console.error('消息解析失败:', e);
      }
    });
  },

  // 显示开锁成功提示
  _showUnlockSuccess: function() {
    console.log('🎉 显示开锁成功提示');
    
    // 清除超时定时器
    if (this.data.unlockTimeoutTimer) {
      clearTimeout(this.data.unlockTimeoutTimer);
      this.data.unlockTimeoutTimer = null;
    }
    
    // 显示成功弹窗
    wx.showToast({
      title: '开锁成功！',
      icon: 'success',
      duration: 2000
    });
    
    // 延迟切换到关锁界面，等待弹窗显示完成
    setTimeout(() => {
      console.log('🔄 切换到关锁界面');
      this.setData({
        isLocked: false,
        isUnlocked: true,
        hardwareLockStatus: false,
        buttonText: '关锁',
        buttonIcon: '/assets/icons/lock.png',
        buttonAction: 'lock',
        showUnlockButton: false,
        showLockButton: true,
        slideDistance: this.data.maxSlideDistance || 300, // 图标移到右边
        status: '车辆已启动'
      });
      console.log('✅ UI状态已切换到关锁模式');
      
      // 更新VOUT状态为ON
      this.setData({
        voutStatus: 'ON'
      });
    }, 1000); // 1秒后切换，确保用户看到成功提示
  },

  // 显示开锁失败提示
  _showUnlockFailed: function() {
    wx.showModal({
      title: '开锁失败',
      content: '请稍后重试',
      showCancel: false
    });
    // 恢复锁状态
    this.setData({
      isLocked: true,
      buttonText: '启动',
      buttonIcon: '/assets/icons/power.png',
      slideDistance: 0 // 图标回到左边
    });
  },

  // 新增：关锁功能
  lockVehicle: function() {
    // 显示加载提示
    wx.showLoading({
      title: '正在关锁...',
      mask: true
    });

    // 获取当前位置信息
    const currentLocation = {
      latitude: this.data.location.latitude,
      longitude: this.data.location.longitude
    };

    console.log('发送关锁请求:', {
      vehicleId: this.data.vehicleId,
      location: currentLocation,
      apiUrl: this.data.apiConfig.baseUrl
    });

    // 使用VehicleAPI模块发送关锁请求
    VehicleAPI.lockVehicle(
      this.data.vehicleId,
      currentLocation.latitude,
      currentLocation.longitude,
      null // orderId，暂时传null
    ).then(res => {
      wx.hideLoading();
      console.log('关锁请求响应:', res);
      
      if (res.code === 200) {
        this.data.commandId = res.data.command_id;
        // 不再需要建立WebSocket连接，全局连接已经订阅了所有命令
        console.log('✅ 关锁指令已发送，等待硬件响应...');
        this.setData({ 
          status: '关锁指令发送中...',
          isLocked: true,
          buttonText: '启动',
          buttonIcon: '/assets/icons/power.png',
          slideDistance: 0  // 重置滑动距离
        });
        
        // 显示临时提示
        wx.showToast({
          title: '关锁指令已发送',
          icon: 'success'
        });
      } else {
        wx.showToast({
          title: res.message || '关锁失败',
          icon: 'none'
        });
      }
    }).catch(err => {
      console.error('关锁请求失败:', err);
      wx.hideLoading();
      this.setData({
        isLocked: false,
        buttonText: '关锁',
        buttonIcon: '/assets/icons/lock.png'
      });
      wx.showToast({
        title: '网络请求失败',
        icon: 'none'
      });
    });
  },

  // 新增：为开锁建立WebSocket连接
  _setupWebSocketForUnlock: function() {
    if (this.socket) {
      this.socket.close();
    }

    const wsUrl = this.data.apiConfig.wsBaseUrl;
    console.log('建立开锁WebSocket连接:', wsUrl);

    this.socket = wx.connectSocket({
      url: wsUrl,
      header: {
        'Authorization': `Bearer ${wx.getStorageSync('token')}`
      },
      success: () => {
        console.log('开锁WebSocket连接请求已发送');
      },
      fail: (err) => {
        console.error('开锁WebSocket连接请求失败:', err);
        wx.showToast({
          title: 'WebSocket连接失败',
          icon: 'none'
        });
      }
    });

    this.socket.onOpen(() => {
      console.log('开锁WebSocket连接已建立');
      this.socket.send({
        data: JSON.stringify({
          type: 'subscribe_response',
          commandId: 'OPENVEHICLE', // 开锁命令ID
          vehicleId: this.data.vehicleId,
          command_id: this.data.commandId, // 保留原始命令ID用于匹配响应
          clientId: 'client_1753255977940_e0r4vjvl9' // 添加客户端ID
        }),
        success: () => {
          console.log('开锁订阅消息发送成功');
        },
        fail: (err) => {
          console.error('开锁订阅消息发送失败:', err);
        }
      });
    });

    this.socket.onError((err) => {
      console.error('开锁WebSocket连接失败:', err);
      wx.showToast({
        title: 'WebSocket连接失败',
        icon: 'none'
      });
    });

    this.socket.onClose(() => {
      console.log('开锁WebSocket连接已关闭');
    });

    this.socket.onMessage(res => {
      try {
        const data = JSON.parse(res.data);
        console.log('收到开锁WebSocket消息:', data);
        
        // 处理硬件响应消息
        if (data.type === 'hardware_response' && data.commandId === 'OPENVEHICLE') {
          console.log('🔓 收到开锁硬件响应:', data.response);
          
          if (data.response && data.response.success) {
            console.log('✅ 开锁成功，显示成功提示');
            this._showUnlockSuccess();
          } else {
            console.log('❌ 开锁失败，显示失败提示');
            this._showUnlockFailed();
            this.setData({ isLocked: true }); // 恢复锁状态
          }
        }
        // 处理其他类型的消息（连接成功、订阅成功等）
        else if (data.type === 'connection' || data.type === 'subscribed') {
          console.log('📡 收到系统消息:', data.message);
        }
      } catch (e) {
        console.error('开锁消息解析失败:', e);
      }
    });
  },

  // 新增：为关锁建立WebSocket连接
  _setupWebSocketForLock: function() {
    if (this.socket) {
      this.socket.close();
    }

    const wsUrl = this.data.apiConfig.wsBaseUrl;
    console.log('建立关锁WebSocket连接:', wsUrl);

    // 修复：正确使用wx.connectSocket
    this.socket = wx.connectSocket({
      url: wsUrl,
      header: {
        'Authorization': `Bearer ${wx.getStorageSync('token')}`
      },
      success: () => {
        console.log('关锁WebSocket连接请求已发送');
      },
      fail: (err) => {
        console.error('关锁WebSocket连接请求失败:', err);
        wx.showToast({
          title: 'WebSocket连接失败',
          icon: 'none'
        });
      }
    });

    // 添加连接事件处理
    this.socket.onOpen(() => {
      console.log('关锁WebSocket连接已建立');
      // 发送订阅消息 - 关锁命令
      this.socket.send({
        data: JSON.stringify({
          type: 'subscribe_response',
          commandId: 'CLOSEVEHICLE', // 关锁命令ID
          vehicleId: this.data.vehicleId,
          command_id: this.data.commandId, // 保留原始命令ID用于匹配响应
          clientId: 'client_1753255977940_e0r4vjvl9' // 添加客户端ID
        }),
        success: () => {
          console.log('关锁订阅消息发送成功');
        },
        fail: (err) => {
          console.error('关锁订阅消息发送失败:', err);
        }
      });
    });

    this.socket.onError((err) => {
      console.error('关锁WebSocket连接失败:', err);
      wx.showToast({
        title: 'WebSocket连接失败',
        icon: 'none'
      });
    });

    this.socket.onClose(() => {
      console.log('关锁WebSocket连接已关闭');
    });

    this.socket.onMessage(res => {
      try {
        const data = JSON.parse(res.data);
        console.log('收到关锁WebSocket消息:', data);
        
        // 处理硬件响应消息
        if (data.type === 'hardware_response' && data.commandId === 'CLOSEVEHICLE') {
          console.log('🔒 收到关锁硬件响应:', data.response);
          
          if (data.response && data.response.success) {
            console.log('✅ 关锁成功，显示成功提示');
            this._showLockSuccess();
          } else {
            console.log('❌ 关锁失败，显示失败提示');
            this._showLockFailed();
            this.setData({ isLocked: false }); // 恢复开锁状态
          }
        }
        // 处理其他类型的消息（连接成功、订阅成功等）
        else if (data.type === 'connection' || data.type === 'subscribed') {
          console.log('📡 收到系统消息:', data.message);
        }
      } catch (e) {
        console.error('关锁消息解析失败:', e);
      }
    });
  },

  // 新增：显示关锁成功提示
  _showLockSuccess: function() {
    console.log('🎉 显示关锁成功提示');
    
    // 清除超时定时器
    if (this.data.unlockTimeoutTimer) {
      clearTimeout(this.data.unlockTimeoutTimer);
      this.data.unlockTimeoutTimer = null;
    }
    
    // 显示成功弹窗
    wx.showToast({
      title: '关锁成功！',
      icon: 'success',
      duration: 2000
    });
    
    // 延迟切换到开锁界面，等待弹窗显示完成
    setTimeout(() => {
      console.log('🔄 切换到开锁界面');
      this.setData({
        isLocked: true,
        isUnlocked: false,
        hardwareLockStatus: true,
        buttonText: '启动',
        buttonIcon: '/assets/icons/power.png',
        buttonAction: 'unlock',
        showUnlockButton: true,
        showLockButton: false,
        slideDistance: 0, // 图标回到左边
        status: '车辆已关锁'
      });
      console.log('✅ UI状态已切换到开锁模式');
      
      // 更新VOUT状态为OFF
      this.setData({
        voutStatus: 'OFF'
      });
    }, 1000); // 1秒后切换，确保用户看到成功提示
  },

  // 新增：显示关锁失败提示
  _showLockFailed: function() {
    wx.showModal({
      title: '关锁失败',
      content: '请稍后重试',
      showCancel: false
    });
    // 恢复开锁状态
    this.setData({
      isLocked: false,
      buttonText: '关锁',
      buttonIcon: '/assets/icons/power.png',
      buttonAction: 'lock',
      showUnlockButton: false,
      showLockButton: true,
      slideDistance: this.data.maxSlideDistance || 300 // 图标保持在右边
    });
  },

  // 组件销毁时关闭WebSocket和清理定时器
  onUnload: function() {
    if (this.socket) {
      this.socket.close();
    }
    if (this.data.unlockSuccessTimer) {
      clearTimeout(this.data.unlockSuccessTimer);
    }
  },

  // 启动车辆 (这个方法可能不需要了，因为我们在endSlide中已经处理)
  startVehicle() {
    console.log('🚗 执行车辆操作，当前状态:', {
      isLocked: this.data.isLocked,
      buttonAction: this.data.buttonAction,
      buttonText: this.data.buttonText
    });
    
    if (this.data.buttonAction === 'unlock' || this.data.isLocked) {
      // 执行开锁操作
      console.log('🔓 执行开锁操作');
      this.unlockVehicle();
    } else if (this.data.buttonAction === 'lock' || !this.data.isLocked) {
      // 执行关锁操作
      console.log('🔒 执行关锁操作');
      this.lockVehicle();
    }
  },

  // 新增：开锁车辆
  unlockVehicle: function() {
    // 显示加载提示
    wx.showLoading({
      title: '正在启动...',
      mask: true
    });

    // 获取当前位置信息
    const currentLocation = {
      latitude: this.data.location.latitude || 30.5236,
      longitude: this.data.location.longitude || 114.3896
    };

    console.log('发送开锁请求:', {
      vehicleId: this.data.vehicleId,
      location: currentLocation,
      apiUrl: this.data.apiConfig.baseUrl
    });

    // 使用VehicleAPI模块发送开锁请求，传递位置信息
    VehicleAPI.unlockVehicle(
      this.data.vehicleId,
      currentLocation.latitude,
      currentLocation.longitude
    ).then(res => {
      wx.hideLoading();
      console.log('开锁请求响应:', res);
      
      if (res.code === 200) {
        this.data.commandId = res.data.command_id;
        // 不再需要建立新的WebSocket连接，全局连接已经订阅了所有命令
        console.log('✅ 开锁指令已发送，等待硬件响应...');
        
        // 显示临时提示
        wx.showToast({
          title: '开锁指令已发送',
          icon: 'success',
          duration: 2000
        });
      } else {
        wx.showToast({
          title: '启动失败: ' + res.message,
          icon: 'error'
        });
      }
    }).catch(error => {
      wx.hideLoading();
      console.error('开锁请求失败:', error);
      wx.showToast({
        title: '网络错误',
        icon: 'error'
      });
    });
  },

  // 新增：关锁车辆
  lockVehicle: function() {
    // 显示加载提示
    wx.showLoading({
      title: '正在关锁...',
      mask: true
    });

    // 获取当前位置信息
    const currentLocation = {
      latitude: this.data.location.latitude,
      longitude: this.data.location.longitude
    };

    // 直接发送关锁请求，全局WebSocket已经订阅了所有命令
    console.log('发送关锁请求:', {
      vehicleId: this.data.vehicleId,
      location: currentLocation,
      apiUrl: this.data.apiConfig.baseUrl
    });

    VehicleAPI.lockVehicle(
      this.data.vehicleId,
      currentLocation.latitude,
      currentLocation.longitude,
      null // orderId，暂时传null
    ).then(res => {
      wx.hideLoading();
      console.log('关锁请求响应:', res);
      
      if (res.code === 200) {
        this.data.commandId = res.data.command_id;
        
        // 不再需要发送订阅消息，全局连接已经订阅了所有命令
        console.log('✅ 关锁指令已发送，等待硬件响应...');
        
        // 显示临时提示
        wx.showToast({
          title: '关锁指令已发送',
          icon: 'success',
          duration: 2000
        });
      } else {
        wx.showToast({
          title: '关锁失败: ' + res.message,
          icon: 'error'
        });
      }
    }).catch(error => {
      wx.hideLoading();
      console.error('关锁请求失败:', error);
      wx.showToast({
        title: '网络错误',
        icon: 'error'
      });
    });
  },

  // 新增：设置关锁WebSocket连接
  _setupWebSocketForLock: function() {
    return new Promise((resolve, reject) => {
      console.log('🔒 设置关锁WebSocket连接');
      
      // 关闭之前的连接
      if (this.socket) {
        this.socket.close();
      }

      // 建立新的WebSocket连接
      this.socket = wx.connectSocket({
        url: this.data.apiConfig.wsBaseUrl,
        success: () => {
          console.log('关锁WebSocket连接请求已发送');
        },
        fail: (error) => {
          console.error('关锁WebSocket连接失败:', error);
          reject(new Error('WebSocket连接失败'));
        }
      });

      this.socket.onOpen(() => {
        console.log('关锁WebSocket连接已建立');
        resolve(); // WebSocket连接建立成功
      });

      this.socket.onError((error) => {
        console.error('关锁WebSocket连接失败:', error);
        reject(new Error('WebSocket连接失败'));
      });

      this.socket.onClose(() => {
        console.log('关锁WebSocket连接已关闭');
      });

      this.socket.onMessage(res => {
        try {
          const data = JSON.parse(res.data);
          console.log('收到关锁WebSocket消息:', data);
          
          // 处理硬件响应消息
          if (data.type === 'hardware_response' && data.commandId === 'CLOSEVEHICLE') {
            console.log('🔒 收到关锁硬件响应:', data.response);
            
            if (data.response && data.response.success) {
              console.log('✅ 关锁成功，显示成功提示');
              this._showLockSuccess();
            } else {
              console.log('❌ 关锁失败，显示失败提示');
              this._showLockFailed();
              this.setData({ isLocked: false }); // 恢复开锁状态
            }
          }
          // 处理其他类型的消息（连接成功、订阅成功等）
          else if (data.type === 'connection' || data.type === 'subscribed') {
            console.log('📡 收到系统消息:', data.message);
          }
        } catch (e) {
          console.error('关锁消息解析失败:', e);
        }
      });
    });
  },

  // 发送关锁订阅消息
  _sendLockVehicleSubscription: function(commandId) {
    if (!this.socket) {
      console.error('关锁WebSocket连接不存在');
      return;
    }

    const clientId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const subscribeMessage = {
      type: 'subscribe_response',
      vehicleId: this.data.vehicleId,
      commandId: 'CLOSEVEHICLE',
      command_id: commandId,
      clientId: clientId
    };
    
    console.log('关锁订阅消息:', subscribeMessage);
    
    this.socket.send({
      data: JSON.stringify(subscribeMessage),
      success: () => {
        console.log('关锁订阅消息发送成功，客户端ID:', clientId);
      },
      fail: (error) => {
        console.error('关锁订阅消息发送失败:', error);
      }
    });
  },


  // 开启坐垫
  openSeat: function() {
    if (this.data.isLocked) {
      wx.showToast({
        title: '请先启动车辆',
        icon: 'none',
        duration: 2000
      });
      return;
    }
    
    wx.showToast({
      title: '坐垫开启成功',
      icon: 'success',
      duration: 2000
    });
  },

  // 联系客服
  contactService: function() {
    wx.makePhoneCall({
      phoneNumber: '400-123-4567',
      success: function() {
        console.log('拨打电话成功');
      },
      fail: function() {
        console.log('拨打电话失败');
      }
    });
  },

  // 查看位置详情
  viewLocationDetail: function() {
    const { location } = this.data;
    wx.navigateTo({
      url: `/pages/location_detail/location_detail?name=${encodeURIComponent(location.name)}&latitude=${location.latitude}&longitude=${location.longitude}`
    });
  },

  // 刷新车辆信息
  refreshVehicleInfo: function() {
    wx.showLoading({
      title: '刷新中...',
    });
    
    // 刷新VOUT状态
    this.checkVOUTStatus();
    
    // 模拟刷新过程
    setTimeout(() => {
      wx.hideLoading();
      
      // 更新最后刷新时间
      const now = new Date();
      const year = now.getFullYear();
      const month = (now.getMonth() + 1).toString().padStart(2, '0');
      const day = now.getDate().toString().padStart(2, '0');
      const hour = now.getHours().toString().padStart(2, '0');
      const minute = now.getMinutes().toString().padStart(2, '0');
      
      this.setData({
        lastUpdateTime: `${year}-${month}-${day} ${hour}:${minute}`
      });
      
      wx.showToast({
        title: '刷新成功',
        icon: 'success'
      });
    }, 1500);
  },

  // 页面相关事件处理函数
  onShareAppMessage: function() {
    return {
      title: '共享电动车 - ' + this.data.vehicleId,
      path: '/pages/index/index',
      imageUrl: '/assets/icons/share-image.png'
    };
  },

  bindViewTap() {
    wx.navigateTo({
      url: '../logs/logs'
    })
  },
  onChooseAvatar(e) {
    const { avatarUrl } = e.detail
    const { nickName } = this.data.userInfo
    this.setData({
      "userInfo.avatarUrl": avatarUrl,
      hasUserInfo: nickName && avatarUrl && avatarUrl !== defaultAvatarUrl,
    })
  },
  onInputChange(e) {
    const nickName = e.detail.value
    const { avatarUrl } = this.data.userInfo
    this.setData({
      "userInfo.nickName": nickName,
      hasUserInfo: nickName && avatarUrl && avatarUrl !== defaultAvatarUrl,
    })
  },
  getUserProfile(e) {
    // 推荐使用wx.getUserProfile获取用户信息，开发者每次通过该接口获取用户个人信息均需用户确认，开发者妥善保管用户快速填写的头像昵称，避免重复弹窗
    wx.getUserProfile({
      desc: '展示用户信息', // 声明获取用户个人信息后的用途，后续会展示在弹窗中，请谨慎填写
      success: (res) => {
        console.log(res)
        this.setData({
          userInfo: res.userInfo,
          hasUserInfo: true
        })
      }
    })
  },
  // 更新车辆名称的方法
  updateVehicleName: function(vehicleId, newName) {
    // 只有当当前显示的车辆ID与传入的ID匹配时才更新
    if (this.data.vehicleId === vehicleId) {
      this.setData({
        vehicleName: newName
      });
    }
  },
  // 导航到NFC管理页面
  navigateToNFCManagement: function() {
    // 使用与vehicle_info.js中相同的逻辑
    wx.navigateTo({
      url: '/pages/nfc/nfc_management',
      success: function() {
        console.log('成功跳转到NFC管理页面');
      },
      fail: function(error) {
        console.error('跳转失败:', error);
        
        // 如果直接跳转失败，我们通过中间页面nfc来跳转
        wx.navigateTo({
          url: '/pages/nfc/nfc?redirect=true',
          fail: function(err) {
            // 如果还是失败，提示用户
            wx.showToast({
              title: 'NFC功能暂不可用',
              icon: 'none',
              duration: 2000
            });
          }
        });
      }
    });
  },

  // 导航到车辆位置详情页面
  navigateToVehicleLocation: function() {
    wx.navigateTo({
      url: '/pages/vehicle_location/vehicle_location',
      success: function() {
        console.log('成功跳转到车辆位置详情页面');
      },
      fail: function(error) {
        console.error('跳转失败:', error);
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none',
          duration: 2000
        });
      }
    });
  },

  // ==================== VOUT状态管理 ====================

  // 初始化VOUT状态检查
  initVOUTStatusCheck: function() {
    console.log('🔌 初始化VOUT状态检查');
    
    // 立即检查一次VOUT状态
    this.checkVOUTStatus();
    
    // 设置定时检查VOUT状态（每2分钟检查一次）
    this.data.voutCheckTimer = setInterval(() => {
      this.checkVOUTStatus();
    }, 120000); // 2分钟 = 120000毫秒
  },

  // 检查VOUT状态
  checkVOUTStatus: function() {
    if (this.data.isVoutChecking) {
      console.log('VOUT状态检查正在进行中，跳过本次检查');
      return;
    }

    console.log('🔍 检查VOUT状态，车辆ID:', this.data.vehicleId);
    
    this.setData({
      isVoutChecking: true
    });

    // 使用InfluxDBApi获取VOUT状态
    InfluxDBApi.getVehicleVOUTStatus(this.data.vehicleId).then(res => {
      console.log('📊 VOUT状态响应:', res);
      
      if (res.code === 200 && res.data) {
        const voutStatus = res.data.vout || res.data.VOUT || 'OFF';
        console.log('🔌 当前VOUT状态:', voutStatus);
        
        // 更新VOUT状态
        this.setData({
          voutStatus: voutStatus,
          isVoutChecking: false
        });
        
        // 根据VOUT状态同步UI
        this.syncUIWithVOUTStatus(voutStatus);
      } else {
        console.warn('获取VOUT状态失败，使用默认状态');
        this.setData({
          isVoutChecking: false
        });
      }
    }).catch(err => {
      console.error('❌ 检查VOUT状态失败:', err);
      
      // 如果是配置错误（ALLOWED_HOSTS），只记录不显示
      if (err.isConfigError) {
        console.warn('⚠️ 服务器配置问题，VOUT状态检查已跳过');
      }
      
      this.setData({
        isVoutChecking: false
      });
    });
  },

  // 根据VOUT状态同步UI
  syncUIWithVOUTStatus: function(voutStatus) {
    console.log('🔄 根据VOUT状态同步UI:', voutStatus);
    
    const isVehicleOn = voutStatus === 'ON';
    
    if (isVehicleOn) {
      // VOUT为ON，车辆开启状态，显示关锁界面
      console.log('🚗 车辆已开启，切换到关锁界面');
      this.setData({
        isLocked: false,
        isUnlocked: true,
        hardwareLockStatus: false,
        buttonText: '关锁',
        buttonIcon: '/assets/icons/lock.png',
        buttonAction: 'lock',
        showUnlockButton: false,
        showLockButton: true,
        slideDistance: this.data.maxSlideDistance || 300, // 图标移到右边
        status: '车辆已启动'
      });
    } else {
      // VOUT为OFF，车辆关闭状态，显示开锁界面
      console.log('🔒 车辆已关闭，切换到开锁界面');
      this.setData({
        isLocked: true,
        isUnlocked: false,
        hardwareLockStatus: true,
        buttonText: '启动',
        buttonIcon: '/assets/icons/power.png',
        buttonAction: 'unlock',
        showUnlockButton: true,
        showLockButton: false,
        slideDistance: 0, // 图标回到左边
        status: '车辆已关锁'
      });
    }
  },

  // 强制同步VOUT状态（用于手动刷新）
  forceSyncVOUTStatus: function() {
    console.log('🔄 强制同步VOUT状态');
    this.checkVOUTStatus();
  }
})
