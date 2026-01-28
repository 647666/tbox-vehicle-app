// app.js
App({
  globalData: {
    apiBaseUrl: 'https://api.xnclwsmart.com.cn',  // 统一域名 xnclwsmart
    wsBaseUrl: 'wss://xnclwsmart.com.cn/car/ws',      // 车联网WebSocket接口
    userInfo: null,
    hasLogin: false,
    phoneNumber: '',
    token: '',
    openid: null,
    vehicleList: [],
    currentVehicle: {
      id: '862225078009800', // 以IMEI为ID
      name: '武汉LC008',
      battery: 100,
      isOnline: true,
      isLocked: true
    },
    vehicles: [{
      id: '862225078009800',
      name: '武汉LC008',
      battery: 100,
      isOnline: true,
      isLocked: true
    }]
  },
  
  onLaunch: function() {
    // 启动时从本地存储加载车辆信息
    try {
      const storedVehicles = wx.getStorageSync('vehicles');
      const storedCurrentVehicle = wx.getStorageSync('currentVehicle');
      
      if (storedVehicles && storedVehicles.length > 0) {
        this.globalData.vehicles = storedVehicles;
      } else {
        // 如果本地存储没有车辆信息，将默认值存储到本地
        wx.setStorageSync('vehicles', this.globalData.vehicles);
      }
      
      if (storedCurrentVehicle) {
        this.globalData.currentVehicle = storedCurrentVehicle;
      } else {
        // 如果本地存储没有当前车辆信息，将默认值存储到本地
        wx.setStorageSync('currentVehicle', this.globalData.currentVehicle);
      }
    } catch (e) {
      console.error('加载车辆信息失败:', e);
    }

    // 展示本地存储能力
    const logs = wx.getStorageSync('logs') || [];
    logs.unshift(Date.now());
    wx.setStorageSync('logs', logs);

    // 加载登录状态（只加载我们自己的登录状态，不自动微信登录）
    this.loadLoginStatus();
    
    // 注释掉自动微信登录，让用户手动登录
    // this.login();
    // this.getUserInfo();
  },
  
  login: function() {
    // 微信登录（仅获取code，不自动设置登录状态）
    wx.login({
      success: res => {
        // 发送 res.code 到后台换取 openId, sessionKey, unionId
        if (res.code) {
          // 可以将res.code发送给后台，后台换取openid和session_key
          console.log('微信登录成功，code:', res.code);
          
          // 仅保存openid，不设置登录状态
          this.globalData.openid = 'mock_openid_' + Math.random().toString(36).substr(2, 10);
          // 不自动设置 hasLogin = true，让用户手动登录
        } else {
          console.log('微信登录失败：' + res.errMsg);
        }
      }
    });
  },
  
  getUserInfo: function() {
    // 获取微信用户信息（仅获取，不自动设置登录状态）
    wx.getSetting({
      success: res => {
        if (res.authSetting['scope.userInfo']) {
          // 已经授权，可以直接调用 getUserInfo 获取头像昵称，不会弹框
          wx.getUserInfo({
            success: res => {
              // 可以将 res 发送给后台解码出 unionId
              // 仅保存微信用户信息，不设置登录状态
              this.globalData.userInfo = res.userInfo;
              
              // 由于 getUserInfo 是网络请求，可能会在 Page.onLoad 之后才返回
              // 所以此处加入 callback 以防止这种情况
              if (this.userInfoReadyCallback) {
                this.userInfoReadyCallback(res);
              }
            }
          });
        }
      }
    });
  },
  
  // 获取车辆列表
  getVehicleList: function(callback) {
    // 模拟从服务器获取车辆列表
    setTimeout(() => {
      const vehicleList = [
        {
          id: '862225078009800',
          name: '武汉LC008',
          battery: 100,
          isOnline: true,
          isLocked: true,
          location: {
            name: '武汉理工大学创新创业园',
            longitude: 114.3896,
            latitude: 30.5236
          }
        },
        {
          id: 'LC009',
          name: '武汉LC009',
          battery: 85,
          isOnline: true,
          isLocked: true,
          location: {
            name: '武汉大学文理学部',
            longitude: 114.3567,
            latitude: 30.5328
          }
        }
      ];
      
      this.globalData.vehicleList = vehicleList;
      
      if (callback) {
        callback(vehicleList);
      }
    }, 500);
  },
  
  // 加载登录状态
  loadLoginStatus: function() {
    try {
      const token = wx.getStorageSync('token');
      const userInfo = wx.getStorageSync('userInfo');
      const phoneNumber = wx.getStorageSync('phoneNumber');
      
      // 只有当用户之前通过我们的登录流程登录过，才恢复登录状态
      if (token && userInfo && phoneNumber) {
        this.globalData.hasLogin = true;
        this.globalData.userInfo = userInfo;
        this.globalData.phoneNumber = phoneNumber;
        this.globalData.token = token;
        
        console.log('应用启动时恢复用户登录状态:', {
          hasLogin: this.globalData.hasLogin,
          userInfo: this.globalData.userInfo,
          phoneNumber: this.globalData.phoneNumber
        });
      } else {
        // 确保应用启动时为未登录状态
        this.globalData.hasLogin = false;
        this.globalData.userInfo = null;
        this.globalData.phoneNumber = '';
        this.globalData.token = '';
        
        console.log('应用启动时设置为未登录状态');
      }
    } catch (error) {
      console.error('加载登录状态失败:', error);
      // 出错时也设置为未登录状态
      this.globalData.hasLogin = false;
      this.globalData.userInfo = null;
      this.globalData.phoneNumber = '';
      this.globalData.token = '';
    }
  },

  // 设置登录状态
  setLoginStatus: function(userInfo, phoneNumber, token) {
    this.globalData.hasLogin = true;
    this.globalData.userInfo = userInfo;
    this.globalData.phoneNumber = phoneNumber;
    this.globalData.token = token;
    
    // 保存到本地存储
    wx.setStorageSync('userInfo', userInfo);
    wx.setStorageSync('phoneNumber', phoneNumber);
    wx.setStorageSync('token', token);
    
    console.log('全局登录状态已更新:', {
      userInfo: userInfo,
      phoneNumber: phoneNumber
    });
    
    // 通知所有页面登录状态已更新
    if (this.loginStatusUpdateCallback) {
      this.loginStatusUpdateCallback();
    }
  },

  // 清除登录状态
  clearLoginStatus: function() {
    this.globalData.hasLogin = false;
    this.globalData.userInfo = null;
    this.globalData.phoneNumber = '';
    this.globalData.token = '';
    
    // 清除本地存储
    wx.removeStorageSync('userInfo');
    wx.removeStorageSync('phoneNumber');
    wx.removeStorageSync('token');
    
    console.log('全局登录状态已清除');
    
    // 通知所有页面登录状态已更新
    if (this.loginStatusUpdateCallback) {
      this.loginStatusUpdateCallback();
    }
  },

  // 获取登录状态
  getLoginStatus: function() {
    return {
      hasLogin: this.globalData.hasLogin,
      userInfo: this.globalData.userInfo,
      phoneNumber: this.globalData.phoneNumber,
      token: this.globalData.token
    };
  },

  // 添加一个统一的车辆名称更新方法
  updateVehicleName: function(vehicleId, newName) {
    // 1. 更新全局数据
    let updated = false;
    
    // 更新车辆列表中的名称
    this.globalData.vehicles = this.globalData.vehicles.map(vehicle => {
      if (vehicle.id === vehicleId) {
        updated = true;
        return {...vehicle, name: newName};
      }
      return vehicle;
    });
    
    // 更新当前车辆名称
    if (this.globalData.currentVehicle && this.globalData.currentVehicle.id === vehicleId) {
      this.globalData.currentVehicle.name = newName;
      updated = true;
    }
    
    // 更新vehicleList中的名称
    this.globalData.vehicleList = this.globalData.vehicleList.map(vehicle => {
      if (vehicle.id === vehicleId) {
        updated = true;
        return {...vehicle, name: newName};
      }
      return vehicle;
    });
    
    // 2. 更新本地存储
    if (updated) {
      wx.setStorageSync('vehicles', this.globalData.vehicles);
      wx.setStorageSync('currentVehicle', this.globalData.currentVehicle);
      
      // 3. 发送更新通知 - 可选，如果需要通知所有页面
      if (this.vehicleNameUpdateCallback) {
        this.vehicleNameUpdateCallback(vehicleId, newName);
      }
      
      return true;
    }
    
    return false;
  }
})
