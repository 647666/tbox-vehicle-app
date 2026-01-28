import { checkPageLoginStatus } from '../../utils/auth.js';
import vehicleLocationApi from '../../api/vehicleLocationApi.js';
import influxdbApi from '../../api/influxdbApi.js';

Page({
  data: {
    hasLogin: false,
    userInfo: null,
    vehicleId: '',
    vehicleInfo: null,
    vehicleLocation: null,
    batteryInfo: null,
    loading: true,
    error: false,
    errorMessage: ''
  },

  onLoad: function(options) {
    console.log('车辆信息页面加载，参数:', options);
    
    // 检查登录状态
    checkPageLoginStatus(this);
    
    // 获取车辆ID
    const vehicleId = options.id || options.vehicleId;
    if (vehicleId) {
      this.setData({
        vehicleId: vehicleId
      });
      
      // 加载车辆信息
      this.loadVehicleInfo(vehicleId);
    } else {
      this.setData({
        loading: false,
        error: true,
        errorMessage: '缺少车辆ID参数'
      });
    }
  },

  onShow: function() {
    // 页面显示时检查登录状态
    checkPageLoginStatus(this);
  },

  // 加载车辆信息
  loadVehicleInfo: function(vehicleId) {
    console.log('开始加载车辆信息:', vehicleId);
    
    this.setData({
      loading: true,
      error: false
    });

    // 并行加载车辆信息、位置信息和电池信息
    Promise.all([
      this.getVehicleInfo(vehicleId),
      this.getVehicleLocation(vehicleId),
      this.getBatteryInfo(vehicleId)
    ])
    .then(([vehicleInfo, locationInfo, batteryInfo]) => {
      console.log('车辆信息加载完成:', { vehicleInfo, locationInfo, batteryInfo });
      
      this.setData({
        vehicleInfo: vehicleInfo,
        vehicleLocation: locationInfo,
        batteryInfo: batteryInfo,
        loading: false
      });
    })
    .catch((error) => {
      console.error('加载车辆信息失败:', error);
      
      this.setData({
        loading: false,
        error: true,
        errorMessage: error.message || '加载车辆信息失败'
      });
    });
  },

  // 获取车辆基本信息
  getVehicleInfo: function(vehicleId) {
    // 这里可以调用车辆信息API
    // 暂时使用模拟数据
    return new Promise((resolve) => {
      setTimeout(() => {
        const vehicleInfo = {
          id: vehicleId,
          name: `武汉${vehicleId}`,
          license_plate: '鄂A12346',
          model: '智能电动车',
          status: 'available',
          battery: Math.floor(Math.random() * 40) + 60,
          mileage: Math.floor(Math.random() * 1000) + 100,
          last_maintenance: '2024-01-01',
          next_maintenance: '2024-04-01'
        };
        resolve(vehicleInfo);
      }, 500);
    });
  },

  // 获取车辆位置信息
  getVehicleLocation: function(vehicleId) {
    return vehicleLocationApi.getVehicleLocation(vehicleId)
      .then((response) => {
        console.log('获取车辆位置成功:', response);
        return response;
      })
      .catch((error) => {
        console.error('获取车辆位置失败:', error);
        
        // 如果API调用失败，返回默认位置
        return {
          location: {
            latitude: 30.5236,
            longitude: 114.3896,
            timestamp: new Date().toISOString(),
            note: '使用武汉理工大学创新创业园位置数据'
          },
          vehicle_info: {
            license_plate: '鄂A12346',
            model: '智能电动车',
            status: 'available'
          }
        };
      });
  },

  // 获取电池信息
  getBatteryInfo: function(vehicleId) {
    console.log('🔋 获取电池信息:', vehicleId);
    
    return influxdbApi.getVehicleRealTimeInfo(vehicleId)
      .then((response) => {
        console.log('✅ 获取实时信息成功:', response);
        
        // 优先使用实时数据，如果没有则使用电池信息
        const realTimeData = response.data.real_time_metrics;
        const batteryData = response.data.battery_info;
        
        if (realTimeData && realTimeData.battery_level !== undefined) {
          // 使用实时数据，只显示有意义的字段
          const batteryInfo = {
            level: realTimeData.battery_level,
            temperature: realTimeData.temperature || realTimeData.device_temp || 25.0,
            status: this.getBatteryStatus(realTimeData.battery_level),
            timestamp: realTimeData.timestamp
          };
          
          // 只有当实时数据中有电压时才显示
          if (realTimeData.voltage !== undefined) {
            batteryInfo.voltage = realTimeData.voltage;
          }
          
          console.log('📊 使用实时数据:', batteryInfo);
          return batteryInfo;
        } else {
          // 如果没有实时数据，返回默认数据
          console.log('⚠️ 没有实时数据，使用默认值');
          return {
            level: 0,
            voltage: 0,
            current: 0,
            temperature: 0,
            status: 'unknown'
          };
        }
      })
      .catch((error) => {
        console.error('❌ 获取电池信息失败:', error);
        
        // 如果API调用失败，返回默认电池信息
        return {
          level: 75,
          voltage: 48.5,
          current: 2.1,
          temperature: 25.0,
          status: 'normal'
        };
      });
  },

  // 根据电池电量判断状态
  getBatteryStatus: function(level) {
    if (level >= 80) return 'excellent';
    if (level >= 60) return 'good';
    if (level >= 40) return 'normal';
    if (level >= 20) return 'low';
    if (level >= 10) return 'critical';
    return 'unknown';
  },

  // 刷新车辆信息
  refreshVehicleInfo: function() {
    if (this.data.vehicleId) {
      this.loadVehicleInfo(this.data.vehicleId);
    }
  },

  // 导航到车辆位置
  navigateToVehicle: function() {
    if (!this.data.vehicleLocation) {
      wx.showToast({
        title: '暂无车辆位置信息',
        icon: 'none'
      });
      return;
    }

    const location = this.data.vehicleLocation.location;
    const vehicleName = this.data.vehicleInfo ? this.data.vehicleInfo.name : '车辆';

    wx.openLocation({
      latitude: location.latitude,
      longitude: location.longitude,
      name: vehicleName,
      scale: 18
    });
  },

  // 查看车辆详情
  viewVehicleDetails: function() {
    wx.navigateTo({
      url: `/pages/vehicle_management/vehicle_management?id=${this.data.vehicleId}`
    });
  },

  // 跳转到电池管理页面
  navigateToBatteryManagement: function() {
    wx.navigateTo({
      url: `/pages/battery_management/battery_management?vehicleId=${this.data.vehicleId}`
    });
  },

  // 复制IMEI
  copyIMEI: function() {
    wx.setClipboardData({
      data: this.data.vehicleId,
      success: () => {
        wx.showToast({
          title: 'IMEI已复制',
          icon: 'success'
        });
      }
    });
  },

  // 开始用车
  startUsingVehicle: function() {
    wx.showModal({
      title: '开始用车',
      content: '确定要开始使用这辆车吗？',
      success: (res) => {
        if (res.confirm) {
          // 这里可以调用开始用车API
          wx.showToast({
            title: '开始用车成功',
            icon: 'success'
          });
          
          // 跳转到主页面
          wx.switchTab({
            url: '/pages/index/index'
          });
        }
      }
    });
  },

  // 联系客服
  contactService: function() {
    wx.showActionSheet({
      itemList: ['在线客服', '电话客服'],
      success: (res) => {
        if (res.tapIndex === 0) {
          // 在线客服
          wx.navigateTo({
            url: '/pages/customer_service/customer_service'
          });
        } else if (res.tapIndex === 1) {
          // 电话客服
          wx.makePhoneCall({
            phoneNumber: '400-123-4567'
          });
        }
      }
    });
  },

  // 分享车辆信息
  shareVehicleInfo: function() {
    const vehicleInfo = this.data.vehicleInfo;
    const location = this.data.vehicleLocation;
    
    if (!vehicleInfo || !location) {
      wx.showToast({
        title: '车辆信息不完整',
        icon: 'none'
      });
      return;
    }

    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
  },

  // 分享给朋友
  onShareAppMessage: function() {
    const vehicleInfo = this.data.vehicleInfo;
    const location = this.data.vehicleLocation;
    
    return {
      title: `发现一辆${vehicleInfo ? vehicleInfo.name : '智能电动车'}`,
      path: `/pages/vehicle_info/vehicle_info?id=${this.data.vehicleId}`,
      imageUrl: '/assets/icons/electric_scooter.png'
    };
  },

  // 分享到朋友圈
  onShareTimeline: function() {
    const vehicleInfo = this.data.vehicleInfo;
    
    return {
      title: `发现一辆${vehicleInfo ? vehicleInfo.name : '智能电动车'}`,
      imageUrl: '/assets/icons/electric_scooter.png'
    };
  }
}); 