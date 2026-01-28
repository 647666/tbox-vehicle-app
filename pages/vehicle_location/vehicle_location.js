// vehicle_location.js
import vehicleLocationApi from '../../api/vehicleLocationApi.js';
import influxdbApi from '../../api/influxdbApi.js';

Page({
  data: {
    // 地图相关数据
    latitude: 30.5236,
    longitude: 114.3896,
    scale: 14,
    markers: [],
    polyline: [],
    circles: [],
    
    // 位置信息
    myLocation: {
      latitude: 0,
      longitude: 0,
      name: '我的位置'
    },
    vehicleLocation: {
      latitude: 30.5236,
      longitude: 114.3896,
      name: '车辆位置'
    },
    
    // 状态信息
    isMyLocationLoading: false,
    isVehicleLocationLoading: false,
    lastUpdateTime: '',
    
    // 车辆信息
    vehicleId: "862225078009800",
    vehicleName: '武汉LC008',
    isOnline: true,
    isLocked: true,
    
    // 地图控制
    mapCenterFixed: false, // 地图中心是否已固定
    initialLoadComplete: false, // 初始加载是否完成
    mapInitialized: false, // 地图是否已初始化
    
    // InfluxDB实时定位
    useInfluxDB: true, // 是否使用InfluxDB实时定位
    influxdbConnected: false, // InfluxDB连接状态
    realTimeTracking: false, // 实时跟踪状态
    trackingInterval: null, // 跟踪定时器
    locationHistory: [], // 位置历史记录
    maxHistoryPoints: 50, // 最大历史点数
    
    // 实时数据
    realTimeData: {
      location: null,
      battery: null,
      status: null
    }
  },

  onLoad: function(options) {
    console.log('车辆位置页面加载，参数:', options);
    
    // 页面加载时初始化
    this.initPage();
    
    // 如果有传入的车辆位置信息，使用传入的数据
    if (options.vehicleLat && options.vehicleLng) {
      this.setData({
        'vehicleLocation.latitude': parseFloat(options.vehicleLat),
        'vehicleLocation.longitude': parseFloat(options.vehicleLng)
      });
    }
    
    // 延迟初始化地图，避免频繁更新
    setTimeout(() => {
      this.initializeMap();
    }, 100);
  },

  onShow: function() {
    // 页面显示时更新时间
    this.updateCurrentTime();
  },

  // 初始化页面
  initPage: function() {
    this.updateCurrentTime();
  },

  // 初始化地图
  initializeMap: function() {
    console.log('开始初始化地图');
    
    // 先设置默认地图中心，避免滚动
    this.setData({
      latitude: this.data.vehicleLocation.latitude,
      longitude: this.data.vehicleLocation.longitude,
      mapCenterFixed: true,
      mapInitialized: true
    });
    
    // 延迟获取位置信息，避免频繁更新
    setTimeout(() => {
      // 先获取车辆位置，然后获取我的位置
      this.getVehicleLocation().then(() => {
        return this.getMyLocation();
      }).then(() => {
        // 所有位置获取完成后，更新地图标记
        this.updateMapMarkers();
        
        this.setData({
          initialLoadComplete: true
        });
        
        console.log('地图初始化完成');
        
        // 如果启用InfluxDB实时定位，开始连接
        if (this.data.useInfluxDB) {
          this.startInfluxDBTracking();
        }
      }).catch((err) => {
        console.error('地图初始化失败:', err);
        // 即使失败也要更新标记
        this.updateMapMarkers();
      });
    }, 1000); // 增加延迟时间
  },

  // 设置地图中心
  setMapCenter: function() {
    // 如果有车辆位置，以车辆位置为中心
    if (this.data.vehicleLocation.latitude && this.data.vehicleLocation.longitude) {
      this.setData({
        latitude: this.data.vehicleLocation.latitude,
        longitude: this.data.vehicleLocation.longitude,
        mapCenterFixed: true
      });
    }
    // 如果只有我的位置，以我的位置为中心
    else if (this.data.myLocation.latitude && this.data.myLocation.longitude) {
      this.setData({
        latitude: this.data.myLocation.latitude,
        longitude: this.data.myLocation.longitude,
        mapCenterFixed: true
      });
    }
  },

  // 更新当前时间
  updateCurrentTime: function() {
    const now = new Date();
    const formattedTime = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
    
    this.setData({
      lastUpdateTime: formattedTime
    });
  },

  // 使用默认位置
  useDefaultLocation: function(resolve) {
    console.log('使用默认位置');
    
    // 使用默认位置（武汉理工大学创新创业园）
    const defaultLocation = {
      latitude: 30.5236,
      longitude: 114.3896,
      accuracy: '默认位置',
      timestamp: Date.now()
    };
    
    this.setData({
      'myLocation.latitude': defaultLocation.latitude,
      'myLocation.longitude': defaultLocation.longitude,
      'myLocation.accuracy': defaultLocation.accuracy,
      'myLocation.timestamp': defaultLocation.timestamp,
      isMyLocationLoading: false
    });
    
    wx.showToast({
      title: '使用默认位置',
      icon: 'none',
      duration: 2000
    });
    
    resolve(defaultLocation);
  },

  // 获取我的位置
  getMyLocation: function() {
    return new Promise((resolve, reject) => {
      console.log('开始获取我的位置');
      
      this.setData({
        isMyLocationLoading: true
      });

      // 先检查位置权限
      wx.getSetting({
        success: (res) => {
          if (res.authSetting['scope.userLocation'] === false) {
            // 用户拒绝了位置权限，提示用户开启权限
            console.log('位置权限被拒绝，提示用户开启权限');
            
            wx.showModal({
              title: '位置权限',
              content: '需要获取您的位置信息来显示您与车辆的距离。请在设置中开启位置权限。',
              confirmText: '去设置',
              cancelText: '使用默认位置',
              success: (modalRes) => {
                if (modalRes.confirm) {
                  // 用户点击去设置
                  wx.openSetting({
                    success: (settingRes) => {
                      if (settingRes.authSetting['scope.userLocation']) {
                        // 用户开启了权限，重新获取位置
                        this.getMyLocation().then(resolve).catch(reject);
                      } else {
                        // 用户仍然拒绝，使用默认位置
                        this.useDefaultLocation(resolve);
                      }
                    },
                    fail: () => {
                      // 打开设置失败，使用默认位置
                      this.useDefaultLocation(resolve);
                    }
                  });
                } else {
                  // 用户选择使用默认位置
                  this.useDefaultLocation(resolve);
                }
              }
            });
          } else {
            // 有权限或未设置，尝试获取位置
            wx.getLocation({
              type: 'gcj02',
              isHighAccuracy: true, // 启用高精度定位
              highAccuracyExpireTime: 3000, // 高精度定位超时时间
              success: (res) => {
                console.log('获取到我的位置:', res);
                
                // 验证获取到的位置坐标
                if (!this.isValidCoordinate(res.latitude, res.longitude)) {
                  console.warn('获取到的位置坐标无效:', res);
                  throw new Error('位置坐标无效');
                }
                
                const location = {
                  latitude: res.latitude,
                  longitude: res.longitude,
                  accuracy: res.accuracy ? `${res.accuracy}米` : '未知',
                  timestamp: Date.now()
                };
                
                this.setData({
                  'myLocation.latitude': location.latitude,
                  'myLocation.longitude': location.longitude,
                  'myLocation.accuracy': location.accuracy,
                  'myLocation.timestamp': location.timestamp,
                  isMyLocationLoading: false
                });
                
                wx.showToast({
                  title: `位置获取成功 (精度: ${location.accuracy})`,
                  icon: 'success',
                  duration: 1500
                });
                
                resolve(location);
              },
              fail: (err) => {
                console.error('获取位置失败:', err);
                
                // 如果获取位置失败，使用默认位置
                const defaultLocation = {
                  latitude: 30.5236,
                  longitude: 114.3896,
                  accuracy: '默认位置',
                  timestamp: Date.now()
                };
                
                this.setData({
                  'myLocation.latitude': defaultLocation.latitude,
                  'myLocation.longitude': defaultLocation.longitude,
                  'myLocation.accuracy': defaultLocation.accuracy,
                  'myLocation.timestamp': defaultLocation.timestamp,
                  isMyLocationLoading: false
                });
                
                if (err.errMsg && err.errMsg.includes('auth deny')) {
                  wx.showToast({
                    title: '使用默认位置',
                    icon: 'none',
                    duration: 2000
                  });
                } else {
                  wx.showToast({
                    title: '位置获取失败，使用默认位置',
                    icon: 'none',
                    duration: 2000
                  });
                }
                
                resolve(defaultLocation); // 改为resolve而不是reject
              }
            });
          }
        },
        fail: (err) => {
          console.error('获取设置失败:', err);
          
          // 设置失败时也使用默认位置（武汉理工大学创新创业园）
          const defaultLocation = {
            latitude: 30.5236,
            longitude: 114.3896,
            accuracy: '默认位置',
            timestamp: Date.now()
          };
          
          this.setData({
            'myLocation.latitude': defaultLocation.latitude,
            'myLocation.longitude': defaultLocation.longitude,
            'myLocation.accuracy': defaultLocation.accuracy,
            'myLocation.timestamp': defaultLocation.timestamp,
            isMyLocationLoading: false
          });
          
          wx.showToast({
            title: '使用默认位置',
            icon: 'none',
            duration: 2000
          });
          
          resolve(defaultLocation); // 改为resolve而不是reject
        }
      });
    });
  },

  // 获取车辆位置
  getVehicleLocation: function() {
    return new Promise((resolve, reject) => {
      console.log('开始获取车辆位置，车辆ID:', this.data.vehicleId);
      
      this.setData({
        isVehicleLocationLoading: true
      });

      // 调用后端API获取车辆实时位置
      vehicleLocationApi.getVehicleLocation(this.data.vehicleId)
        .then((res) => {
          console.log('获取车辆位置成功:', res);
          
          // 详细检查返回的数据结构
          let location = null;
          
          if (res.data && res.data.location) {
            // 数据结构: {data: {location: {latitude, longitude}}}
            location = res.data.location;
          } else if (res.data && res.data.latitude && res.data.longitude) {
            // 数据结构: {data: {latitude, longitude}}
            location = res.data;
          } else if (res.latitude && res.longitude) {
            // 数据结构: {latitude, longitude}
            location = res;
          } else {
            console.warn('车辆位置数据结构不符合预期:', res);
            throw new Error('车辆位置数据格式不正确');
          }
          
          // 验证坐标的有效性
          if (!this.isValidCoordinate(location.latitude, location.longitude)) {
            console.warn('车辆位置坐标无效:', location);
            throw new Error('车辆位置坐标无效');
          }
          
          // 检查是否为默认坐标（武汉理工大学创新创业园附近）
          if (this.isDefaultCoordinate(location.latitude, location.longitude)) {
            console.warn('车辆位置可能是默认坐标，需要进一步验证');
            
            // 显示更详细的提示
            wx.showModal({
              title: '位置提示',
              content: '车辆位置显示的是默认坐标，可能不是实时位置。建议：\n1. 检查车辆是否在线\n2. 刷新位置信息\n3. 联系客服确认',
              confirmText: '知道了',
              showCancel: false
            });
          }
          
            this.setData({
              'vehicleLocation.latitude': location.latitude,
              'vehicleLocation.longitude': location.longitude,
            'vehicleLocation.accuracy': location.accuracy || '未知',
            'vehicleLocation.timestamp': location.timestamp || Date.now(),
              isVehicleLocationLoading: false
            });
            
            this.updateCurrentTime();
            
            wx.showToast({
              title: '车辆位置已更新',
              icon: 'success',
              duration: 1500
            });
            
            resolve(location);
        })
        .catch((err) => {
          console.error('获取车辆位置失败:', err);
          
          // 如果API调用失败，使用默认位置数据
          const vehicleLocation = {
            latitude: 30.5236 + (Math.random() - 0.5) * 0.001,
            longitude: 114.3896 + (Math.random() - 0.5) * 0.001,
            name: '车辆位置',
            accuracy: '默认数据',
            timestamp: Date.now()
          };
          
          console.log('使用默认车辆位置数据:', vehicleLocation);
          
          this.setData({
            'vehicleLocation.latitude': vehicleLocation.latitude,
            'vehicleLocation.longitude': vehicleLocation.longitude,
            'vehicleLocation.accuracy': vehicleLocation.accuracy,
            'vehicleLocation.timestamp': vehicleLocation.timestamp,
            isVehicleLocationLoading: false
          });
          
          this.updateCurrentTime();
          
          wx.showToast({
            title: '使用默认数据',
            icon: 'none',
            duration: 1500
          });
          
          resolve(vehicleLocation); // 改为resolve，确保流程继续
        });
    });
  },

  // 验证坐标有效性
  isValidCoordinate: function(latitude, longitude) {
    if (typeof latitude !== 'number' || typeof longitude !== 'number') {
      return false;
    }
    
    // 检查坐标范围（中国大致范围）
    if (latitude < 3.86 || latitude > 53.55 || longitude < 73.66 || longitude > 135.05) {
      return false;
    }
    
    return true;
  },

  // 检查是否为默认坐标
  isDefaultCoordinate: function(latitude, longitude) {
    // 检查是否接近武汉理工大学创新创业园的坐标
    const defaultLat = 30.5236;
    const defaultLng = 114.3896;
    const tolerance = 0.001; // 约100米的容差
    
    return Math.abs(latitude - defaultLat) < tolerance && 
           Math.abs(longitude - defaultLng) < tolerance;
  },

  // 更新地图标记
  updateMapMarkers: function() {
    console.log('更新地图标记，我的位置:', this.data.myLocation, '车辆位置:', this.data.vehicleLocation);
    
    const markers = [];
    
    // 添加我的位置标记
    if (this.data.myLocation.latitude && this.data.myLocation.longitude) {
      const myLocationCallout = this.data.myLocation.accuracy ? 
        `我的位置\n精度: ${this.data.myLocation.accuracy}` : 
        '我的位置';
        
      markers.push({
        id: 1,
        latitude: this.data.myLocation.latitude,
        longitude: this.data.myLocation.longitude,
        width: 30,
        height: 30,
        callout: {
          content: myLocationCallout,
          color: '#ffffff',
          fontSize: 12,
          borderRadius: 4,
          bgColor: '#007aff',
          padding: 8,
          display: 'ALWAYS'
        },
        iconPath: '/assets/icons/location.png'
      });
    }
    
    // 添加车辆位置标记
    if (this.data.vehicleLocation.latitude && this.data.vehicleLocation.longitude) {
      const vehicleLocationCallout = this.data.vehicleLocation.accuracy ? 
        `车辆位置\n精度: ${this.data.vehicleLocation.accuracy}` : 
        '车辆位置';
        
      markers.push({
        id: 2,
        latitude: this.data.vehicleLocation.latitude,
        longitude: this.data.vehicleLocation.longitude,
        width: 40,
        height: 40,
        callout: {
          content: vehicleLocationCallout,
          color: '#ffffff',
          fontSize: 12,
          borderRadius: 4,
          bgColor: '#ff3b30',
          padding: 8,
          display: 'ALWAYS'
        },
        iconPath: '/assets/icons/electric_scooter.png'
      });
    }
    
    console.log('设置地图标记:', markers);
    
    // 只有在有标记时才更新，避免空标记导致的地图滚动
    if (markers.length > 0 && this.data.mapInitialized) {
      this.setData({
        markers: markers
      });
    }
  },

  // 导航到我的位置
  navigateToMyLocation: function() {
    if (!this.data.myLocation.latitude || !this.data.myLocation.longitude) {
      wx.showToast({
        title: '请先获取位置',
        icon: 'none'
      });
      return;
    }
    
    wx.openLocation({
      latitude: this.data.myLocation.latitude,
      longitude: this.data.myLocation.longitude,
      name: '我的位置',
      address: '当前位置',
      scale: 16
    });
  },

  // 导航到车辆位置
  navigateToVehicleLocation: function() {
    if (!this.data.vehicleLocation.latitude || !this.data.vehicleLocation.longitude) {
      wx.showToast({
        title: '请先获取车辆位置',
        icon: 'none'
      });
      return;
    }
    
    wx.openLocation({
      latitude: this.data.vehicleLocation.latitude,
      longitude: this.data.vehicleLocation.longitude,
      name: '车辆位置',
      address: '车辆当前位置',
      scale: 16
    });
  },

  // 刷新位置信息
  refreshLocations: function() {
    wx.showLoading({
      title: '正在刷新...',
      mask: true
    });
    
    // 同时刷新我的位置和车辆位置
    Promise.all([
      this.getMyLocation(),
      this.getVehicleLocation()
    ]).then(() => {
      // 所有位置获取完成后，更新地图标记
      this.updateMapMarkers();
      
      wx.hideLoading();
      wx.showToast({
        title: '刷新成功',
        icon: 'success',
        duration: 1500
      });
    }).catch((err) => {
      console.error('刷新位置失败:', err);
      wx.hideLoading();
      wx.showToast({
        title: '刷新失败',
        icon: 'none',
        duration: 1500
      });
    });
  },

  // 地图区域变化事件
  onMapRegionChange: function(e) {
    // 只在初始化完成后才处理地图变化事件，并且不是程序触发的
    if (this.data.initialLoadComplete && this.data.mapCenterFixed && e.detail.type === 'end') {
      console.log('用户手动改变地图区域:', e.detail);
      
      // 限制地图拖动范围，防止过度滚动
      const centerLatitude = e.detail.centerLocation.latitude;
      const centerLongitude = e.detail.centerLocation.longitude;
      
      // 定义允许的拖动范围（以武汉为中心，半径约10公里）
      const maxLatitudeOffset = 0.1; // 约10公里
      const maxLongitudeOffset = 0.1;
      const baseLatitude = 30.5236;
      const baseLongitude = 114.3896;
      
      // 检查是否超出范围
      if (Math.abs(centerLatitude - baseLatitude) > maxLatitudeOffset || 
          Math.abs(centerLongitude - baseLongitude) > maxLongitudeOffset) {
        
        console.log('地图拖动超出范围，重置到中心位置');
        
        // 重置到中心位置
        this.setData({
          latitude: baseLatitude,
          longitude: baseLongitude
        });
        
        wx.showToast({
          title: '已限制拖动范围',
          icon: 'none',
          duration: 1500
        });
      }
    }
  },

  // 返回上一页
  goBack: function() {
    wx.navigateBack({
      delta: 1
    });
  },

  // 检查位置精度
  checkLocationAccuracy: function() {
    const myLocation = this.data.myLocation;
    const vehicleLocation = this.data.vehicleLocation;
    
    let accuracyInfo = [];
    
    // 检查我的位置精度
    if (myLocation.accuracy) {
      if (myLocation.accuracy === '默认位置') {
        accuracyInfo.push('我的位置：使用默认位置，可能不准确');
      } else if (myLocation.accuracy.includes('米')) {
        const accuracyValue = parseInt(myLocation.accuracy);
        if (accuracyValue <= 10) {
          accuracyInfo.push('我的位置：高精度定位');
        } else if (accuracyValue <= 50) {
          accuracyInfo.push('我的位置：中等精度定位');
        } else {
          accuracyInfo.push('我的位置：低精度定位');
        }
      }
    }
    
    // 检查车辆位置精度
    if (vehicleLocation.accuracy) {
      if (vehicleLocation.accuracy === '默认数据') {
        accuracyInfo.push('车辆位置：使用默认数据，可能不准确');
      } else if (vehicleLocation.accuracy === '未知') {
        accuracyInfo.push('车辆位置：精度未知');
      } else {
        accuracyInfo.push(`车辆位置：${vehicleLocation.accuracy}`);
      }
    }
    
    // 检查两个位置是否相同（可能是默认位置）
    if (myLocation.latitude === vehicleLocation.latitude && 
        myLocation.longitude === vehicleLocation.longitude) {
      accuracyInfo.push('⚠️ 我的位置和车辆位置相同，可能是默认位置');
    }
    
    // 计算距离
    if (myLocation.latitude && myLocation.longitude && 
        vehicleLocation.latitude && vehicleLocation.longitude) {
      const distance = this.calculateDistance(
        myLocation.latitude, myLocation.longitude,
        vehicleLocation.latitude, vehicleLocation.longitude
      );
      accuracyInfo.push(`距离：${distance.toFixed(2)}米`);
    }
    
    return accuracyInfo;
  },

  // 计算两点间距离（米）
  calculateDistance: function(lat1, lng1, lat2, lng2) {
    const R = 6371000; // 地球半径（米）
    const dLat = this.deg2rad(lat2 - lat1);
    const dLng = this.deg2rad(lng2 - lng1);
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
              Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  },

  // 角度转弧度
  deg2rad: function(deg) {
    return deg * (Math.PI/180);
  },

  // 刷新位置信息
  refreshLocation: function() {
    console.log('🔄 开始刷新位置信息');
    
    wx.showLoading({
      title: '刷新中...',
    });
    
    // 同时刷新我的位置和车辆位置
    Promise.all([
      this.getMyLocation(),
      this.getVehicleLocation()
    ]).then(([myLocation, vehicleLocation]) => {
      console.log('✅ 位置信息刷新成功');
      
      // 更新地图标记
      this.updateMapMarkers(myLocation, vehicleLocation);
      
      wx.hideLoading();
      wx.showToast({
        title: '位置已刷新',
        icon: 'success',
        duration: 1500
      });
    }).catch((error) => {
      console.error('❌ 刷新位置信息失败:', error);
      
      wx.hideLoading();
      wx.showToast({
        title: '刷新失败',
        icon: 'none',
        duration: 2000
      });
    });
  },

  // 显示位置精度信息
  showLocationAccuracy: function() {
    const accuracyInfo = this.checkLocationAccuracy();
    
    if (accuracyInfo.length > 0) {
      wx.showModal({
        title: '位置精度信息',
        content: accuracyInfo.join('\n'),
        showCancel: false,
        confirmText: '知道了'
      });
    } else {
      wx.showToast({
        title: '暂无位置信息',
        icon: 'none'
      });
    }
  },

  // ==================== InfluxDB实时定位功能 ====================

  // 开始InfluxDB实时跟踪
  startInfluxDBTracking: function() {
    console.log('🚀 开始InfluxDB实时跟踪，车辆ID:', this.data.vehicleId);
    
    if (this.data.realTimeTracking) {
      console.log('实时跟踪已在进行中');
      return;
    }

    this.setData({
      realTimeTracking: true
    });

    // 连接InfluxDB WebSocket
    influxdbApi.connectWebSocket(this.data.vehicleId, {
      location: (data) => this.handleInfluxDBLocationUpdate(data),
      battery: (data) => this.handleInfluxDBBatteryUpdate(data),
      status: (data) => this.handleInfluxDBStatusUpdate(data),
      error: (data) => this.handleInfluxDBError(data)
    });

    // 更新连接状态
    this.updateInfluxDBStatus();
  },

  // 停止InfluxDB实时跟踪
  stopInfluxDBTracking: function() {
    console.log('🛑 停止InfluxDB实时跟踪');
    
    this.setData({
      realTimeTracking: false
    });

    // 关闭WebSocket连接
    influxdbApi.disconnect();

    // 清除定时器
    if (this.data.trackingInterval) {
      clearInterval(this.data.trackingInterval);
      this.setData({
        trackingInterval: null
      });
    }

    // 更新连接状态
    this.updateInfluxDBStatus();
  },

  // 处理InfluxDB位置更新
  handleInfluxDBLocationUpdate: function(data) {
    console.log('📍 收到InfluxDB实时位置更新:', data);
    
    if (!data.data || !data.data.latitude || !data.data.longitude) {
      console.warn('位置数据无效，跳过更新');
      return;
    }

    // 更新车辆位置
    const newVehicleLocation = {
      latitude: data.data.latitude,
      longitude: data.data.longitude,
      name: '车辆位置',
      accuracy: data.data.accuracy ? `${data.data.accuracy}米` : '高精度',
      timestamp: data.data.timestamp,
      speed: data.data.speed,
      heading: data.data.heading,
      altitude: data.data.altitude,
      isOnline: data.data.isOnline
    };

    this.setData({
      'vehicleLocation': newVehicleLocation,
      'realTimeData.location': data.data
    });

    // 添加到位置历史
    this.addToLocationHistory(newVehicleLocation);

    // 更新地图标记
    this.updateMapMarkers();

    // 更新轨迹线
    this.updateTrackingPath();

    // 更新时间
    this.updateCurrentTime();

    // 显示实时更新提示
    if (this.data.realTimeTracking) {
      wx.showToast({
        title: '位置已更新',
        icon: 'success',
        duration: 1000
      });
    }
  },

  // 处理InfluxDB电池更新
  handleInfluxDBBatteryUpdate: function(data) {
    console.log('🔋 收到InfluxDB电池更新:', data);
    
    this.setData({
      'realTimeData.battery': data.data
    });

    // 可以在这里添加电池信息的显示逻辑
    if (data.data.level !== undefined) {
      console.log('电池电量:', data.data.level + '%');
    }
  },

  // 处理InfluxDB状态更新
  handleInfluxDBStatusUpdate: function(data) {
    console.log('📊 收到InfluxDB状态更新:', data);
    
    this.setData({
      'realTimeData.status': data.data,
      'isOnline': data.data.isOnline
    });
  },

  // 处理InfluxDB错误
  handleInfluxDBError: function(data) {
    console.error('❌ InfluxDB错误:', data);
    
    wx.showToast({
      title: '实时数据连接错误',
      icon: 'none',
      duration: 2000
    });
  },

  // 添加到位置历史
  addToLocationHistory: function(location) {
    const history = [...this.data.locationHistory];
    
    // 添加新位置
    history.push({
      latitude: location.latitude,
      longitude: location.longitude,
      timestamp: location.timestamp,
      speed: location.speed,
      heading: location.heading
    });

    // 限制历史记录数量
    if (history.length > this.data.maxHistoryPoints) {
      history.shift();
    }

    this.setData({
      locationHistory: history
    });
  },

  // 更新跟踪轨迹
  updateTrackingPath: function() {
    if (this.data.locationHistory.length < 2) {
      return;
    }

    const points = this.data.locationHistory.map(location => ({
      latitude: location.latitude,
      longitude: location.longitude
    }));

    this.setData({
      polyline: [{
        points: points,
        color: '#007AFF',
        width: 3,
        arrowLine: true,
        borderColor: '#007AFF',
        borderWidth: 1
      }]
    });
  },

  // 更新InfluxDB状态
  updateInfluxDBStatus: function() {
    const status = influxdbApi.getConnectionStatus();
    
    this.setData({
      influxdbConnected: status.isConnected
    });

    console.log('📊 InfluxDB连接状态:', status);
  },

  // 获取InfluxDB历史数据
  getInfluxDBHistory: function() {
    const endTime = new Date().toISOString();
    const startTime = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(); // 最近24小时

    influxdbApi.getHistoricalLocation(this.data.vehicleId, startTime, endTime, 100)
      .then((result) => {
        if (result.code === 200 && result.data.length > 0) {
          console.log('📊 获取到历史位置数据:', result.data.length, '条');
          
          // 更新位置历史
          const history = result.data.map(item => ({
            latitude: item.latitude,
            longitude: item.longitude,
            timestamp: item.timestamp,
            speed: item.speed,
            heading: item.heading
          }));

          this.setData({
            locationHistory: history
          });

          // 更新轨迹
          this.updateTrackingPath();

          wx.showToast({
            title: `加载${result.data.length}条历史记录`,
            icon: 'success',
            duration: 2000
          });
        } else {
          wx.showToast({
            title: '暂无历史数据',
            icon: 'none',
            duration: 2000
          });
        }
      })
      .catch((error) => {
        console.error('获取历史数据失败:', error);
        wx.showToast({
          title: '获取历史数据失败',
          icon: 'none',
          duration: 2000
        });
      });
  },

  // 切换实时跟踪状态
  toggleRealTimeTracking: function() {
    if (this.data.realTimeTracking) {
      this.stopInfluxDBTracking();
      wx.showToast({
        title: '已停止实时跟踪',
        icon: 'success',
        duration: 1500
      });
    } else {
      this.startInfluxDBTracking();
      wx.showToast({
        title: '已开始实时跟踪',
        icon: 'success',
        duration: 1500
      });
    }
  },

  // 清除轨迹
  clearTrackingPath: function() {
    this.setData({
      locationHistory: [],
      polyline: []
    });

    wx.showToast({
      title: '轨迹已清除',
      icon: 'success',
      duration: 1500
    });
  },

  // 页面卸载时清理资源
  onUnload: function() {
    console.log('页面卸载，清理InfluxDB连接');
    this.stopInfluxDBTracking();
  }
}); 