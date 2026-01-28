import { checkPageLoginStatus } from '../../utils/auth.js';
import vehicleLocationApi from '../../api/vehicleLocationApi.js';

Page({
  data: {
    hasLogin: false,
    userInfo: null,
    phoneNumber: '',
    longitude: 114.3896,
    latitude: 30.5236,
    scale: 14,
    markers: [],
    nearbyVehicles: [],
    searchKeyword: '',
    // 新增地图状态管理
    mapLoadError: false,
    mapLoading: true,
    locationPermissionGranted: false,
    networkAvailable: true,
    // 地图控制状态
    mapCenterFixed: false,
    initialLoadComplete: false,
    // 定位相关
    locationAccuracy: 0,
    locationMethod: 'unknown', // 'gps', 'network', 'default', 'manual'
    locationLastUpdate: null,
    // 预设位置
    presetLocations: {
      '武汉理工大学创新创业园': {
        name: '武汉理工大学创新创业园',
        latitude: 30.5236,
        longitude: 114.3896,
        address: '湖北省武汉市洪山区珞狮路122号武汉理工大学创新创业园',
        description: '武汉理工大学创新创业园位于洪山区珞狮路122号，是学校重要的创新创业基地'
      },
      '武汉理工大学马房山校区': {
        name: '武汉理工大学马房山校区',
        latitude: 30.5236,
        longitude: 114.3896,
        address: '湖北省武汉市洪山区珞狮路122号',
        description: '武汉理工大学主校区'
      },
      '武汉理工大学余家头校区': {
        name: '武汉理工大学余家头校区',
        latitude: 30.5800,
        longitude: 114.3500,
        address: '湖北省武汉市武昌区和平大道1178号',
        description: '武汉理工大学余家头校区'
      }
    },
    currentPresetLocation: null
  },

  onLoad: function() {
    console.log('地图页面加载开始');
    
    // 检查网络状态
    this.checkNetworkStatus();
    
    // 检查位置权限
    this.checkLocationPermission();
    
    // 延迟初始化地图，避免频繁更新
    setTimeout(() => {
      this.initializeMap();
    }, 200);
  },

  onShow: function() {
    // 页面显示时检查登录状态
    checkPageLoginStatus(this);
  },

  // 初始化地图
  initializeMap: function() {
    console.log('开始初始化地图');
    
    this.setData({
      mapLoading: true,
      mapLoadError: false,
      mapCenterFixed: false,
      initialLoadComplete: false
    });

    // 在开发环境中，优先使用预设位置
    if (this.isDevelopmentEnvironment()) {
      console.log('检测到开发环境，使用预设位置');
      this.setPresetLocation('武汉理工大学创新创业园');
    }

    // 按顺序获取位置和车辆信息
    this.getUserLocation()
      .then(() => {
        return this.getNearbyVehicles();
      })
      .then(() => {
        console.log('地图初始化完成');
        this.setData({
          mapLoading: false,
          initialLoadComplete: true
        });
        
        // 延迟设置地图中心，确保地图完全加载
        setTimeout(() => {
          this.setMapCenter();
        }, 500);
      })
      .catch((error) => {
        console.error('地图初始化失败:', error);
        this.setData({
          mapLoadError: true,
          mapLoading: false
        });
        this.handleMapError(error, 'initializeMap');
      });
  },

  // 检测是否为开发环境
  isDevelopmentEnvironment: function() {
    // 检查是否在微信开发者工具中
    return wx.getSystemInfoSync().platform === 'devtools' || 
           wx.getSystemInfoSync().platform === 'windows' ||
           wx.getSystemInfoSync().platform === 'mac';
  },

  // 设置预设位置
  setPresetLocation: function(locationName) {
    const presetLocation = this.data.presetLocations[locationName];
    if (presetLocation) {
      console.log('设置预设位置:', presetLocation);
      
      this.setData({
        latitude: presetLocation.latitude,
        longitude: presetLocation.longitude,
        currentPresetLocation: presetLocation,
        locationMethod: 'manual',
        locationLastUpdate: new Date().toISOString()
      });

      // 添加预设位置标记
      const presetMarker = {
        id: 'preset-location',
        latitude: presetLocation.latitude,
        longitude: presetLocation.longitude,
        width: 40,
        height: 40,
        callout: {
          content: presetLocation.name,
          color: '#ffffff',
          fontSize: 14,
          borderRadius: 8,
          padding: 8,
          display: 'ALWAYS',
          bgColor: '#007AFF'
        }
      };

      this.setData({
        markers: [presetMarker]
      });

      wx.showToast({
        title: `已定位到${presetLocation.name}`,
        icon: 'success',
        duration: 2000
      });
    }
  },

  // 切换到预设位置
  switchToPresetLocation: function(e) {
    const locationName = e.currentTarget.dataset.location;
    this.setPresetLocation(locationName);
  },

  // 设置地图中心
  setMapCenter: function() {
    if (!this.data.initialLoadComplete) {
      return;
    }
    
    // 如果有预设位置，优先使用预设位置
    if (this.data.currentPresetLocation) {
      this.setData({
        latitude: this.data.currentPresetLocation.latitude,
        longitude: this.data.currentPresetLocation.longitude,
        mapCenterFixed: true
      });
      return;
    }
    
    // 计算所有标记点的中心位置
    if (this.data.markers.length > 0) {
      const lats = this.data.markers.map(marker => marker.latitude);
      const lngs = this.data.markers.map(marker => marker.longitude);
      
      const centerLat = (Math.min(...lats) + Math.max(...lats)) / 2;
      const centerLng = (Math.min(...lngs) + Math.max(...lngs)) / 2;
      
      this.setData({
        latitude: centerLat,
        longitude: centerLng,
        mapCenterFixed: true
      });
    } else {
      // 如果没有标记点，使用用户位置
      this.setData({
        mapCenterFixed: true
      });
    }
    
    console.log('地图中心设置完成:', this.data.latitude, this.data.longitude);
  },

  // 地图区域变化监听
  onMapRegionChange: function(e) {
    if (this.data.initialLoadComplete && this.data.mapCenterFixed) {
      console.log('地图区域变化:', e.detail);
      
      // 可以在这里处理地图拖动、缩放等事件
      if (e.detail.type === 'end') {
        // 地图操作结束，可以更新数据
        this.updateMapData();
      }
    }
  },

  // 更新地图数据
  updateMapData: function() {
    // 根据当前地图区域更新车辆数据
    console.log('更新地图数据');
    // 这里可以调用API获取当前视野范围内的车辆
  },

  // 检查位置权限
  checkLocationPermission: function() {
    const that = this;
    wx.getSetting({
      success: function(res) {
        if (res.authSetting['scope.userLocation']) {
          that.setData({
            locationPermissionGranted: true
          });
        } else {
          that.setData({
            locationPermissionGranted: false
          });
          // 引导用户开启位置权限
          that.requestLocationPermission();
        }
      }
    });
  },

  // 请求位置权限
  requestLocationPermission: function() {
    const that = this;
    wx.authorize({
      scope: 'scope.userLocation',
      success: function() {
        that.setData({
          locationPermissionGranted: true
        });
      },
      fail: function() {
        wx.showModal({
          title: '位置权限',
          content: '需要获取您的位置信息来显示附近的车辆，请在设置中开启位置权限',
          showCancel: false,
          confirmText: '知道了'
        });
      }
    });
  },

  // 获取用户位置（优化版）
  getUserLocation: function() {
    return new Promise((resolve, reject) => {
      const that = this;
      
      // 如果已经设置了预设位置，直接返回
      if (this.data.currentPresetLocation) {
        console.log('使用预设位置，跳过定位');
        resolve();
        return;
      }
      
      if (!this.data.locationPermissionGranted) {
        console.log('位置权限未授予，使用默认位置');
        this.setData({
          locationMethod: 'default',
          locationLastUpdate: new Date().toISOString()
        });
        resolve();
        return;
      }

      // 显示定位中提示
      wx.showLoading({
        title: '定位中...',
        mask: true
      });

      // 尝试高精度定位
      wx.getLocation({
        type: 'gcj02',
        isHighAccuracy: true, // 开启高精度定位
        highAccuracyExpireTime: 3000, // 高精度定位超时时间，单位ms
        success: function(res) {
          console.log('获取位置成功:', res);
          
          // 判断定位精度
          let locationMethod = 'network';
          if (res.accuracy && res.accuracy < 50) {
            locationMethod = 'gps';
          }
          
          that.setData({
            latitude: res.latitude,
            longitude: res.longitude,
            locationAccuracy: res.accuracy || 0,
            locationMethod: locationMethod,
            locationLastUpdate: new Date().toISOString()
          });
          
          wx.hideLoading();
          
          // 显示定位成功提示
          let accuracyText = '定位成功';
          if (res.accuracy) {
            if (res.accuracy < 10) {
              accuracyText = '高精度定位成功';
            } else if (res.accuracy < 50) {
              accuracyText = '定位成功';
            } else {
              accuracyText = '网络定位成功';
            }
          }
          
          wx.showToast({
            title: accuracyText,
            icon: 'success',
            duration: 2000
          });
          
          resolve();
        },
        fail: function(error) {
          console.error('获取位置失败:', error);
          wx.hideLoading();
          
          // 尝试低精度定位
          that.tryLowAccuracyLocation()
            .then(() => {
              resolve();
            })
            .catch(() => {
              // 使用默认位置
              that.setData({
                locationMethod: 'default',
                locationLastUpdate: new Date().toISOString()
              });
              
              wx.showToast({
                title: '使用默认位置',
                icon: 'none',
                duration: 2000
              });
              
              resolve();
            });
        }
      });
    });
  },

  // 尝试低精度定位
  tryLowAccuracyLocation: function() {
    return new Promise((resolve, reject) => {
      const that = this;
      
      console.log('尝试低精度定位');
      
      wx.getLocation({
        type: 'gcj02',
        isHighAccuracy: false, // 关闭高精度定位
        success: function(res) {
          console.log('低精度定位成功:', res);
          
          that.setData({
            latitude: res.latitude,
            longitude: res.longitude,
            locationAccuracy: res.accuracy || 0,
            locationMethod: 'network',
            locationLastUpdate: new Date().toISOString()
          });
          
          wx.showToast({
            title: '网络定位成功',
            icon: 'success',
            duration: 2000
          });
          
          resolve();
        },
        fail: function(error) {
          console.error('低精度定位也失败:', error);
          reject(error);
        }
      });
    });
  },

  // 获取附近车辆（使用后端API）
  getNearbyVehicles: function() {
    return new Promise((resolve, reject) => {
      const that = this;
      
      if (!this.data.networkAvailable) {
        console.log('网络不可用，使用模拟数据');
        this.loadMockData();
        resolve();
        return;
      }

      wx.showLoading({
        title: '加载中...',
      });

      // 使用后端API获取车辆位置
      const vehicleIds = [
        '862225078009800',
        'LC009',
        'LC010',
        'LC011'
      ];

      // 批量获取车辆位置
      vehicleLocationApi.getVehiclesLocation(vehicleIds)
        .then((responses) => {
          console.log('获取车辆位置成功:', responses);
          
          const vehicles = [];
          const markers = [];
          
          // 如果有预设位置标记，保留它
          const presetMarker = this.data.markers.find(marker => marker.id === 'preset-location');
          if (presetMarker) {
            markers.push(presetMarker);
          }
          
          responses.forEach((response, index) => {
            if (response && response.data) {
              const vehicleData = response.data;
              const vehicle = {
                id: vehicleIds[index],
                name: `武汉${vehicleIds[index]}`,
                battery: Math.floor(Math.random() * 40) + 60, // 模拟电量
                distance: Math.floor(Math.random() * 800) + 100, // 模拟距离
                latitude: vehicleData.location.latitude,
                longitude: vehicleData.location.longitude,
                license_plate: vehicleData.vehicle_info.license_plate,
                model: vehicleData.vehicle_info.model,
                status: vehicleData.vehicle_info.status,
                timestamp: vehicleData.location.timestamp
              };
              
              vehicles.push(vehicle);
              
              // 生成地图标记点
              let marker;
              if (vehicle.id === '862225078009800') {
                // 武汉LC008车辆使用特殊标记样式
                marker = {
                  id: index + 1,
                  latitude: vehicle.latitude,
                  longitude: vehicle.longitude,
                  width: 40,
                  height: 40,
                  callout: {
                    content: `${vehicle.name} - 武汉理工大学创新创业园 (${vehicle.battery}%)`,
                    color: '#ffffff',
                    fontSize: 12,
                    borderRadius: 5,
                    padding: 5,
                    display: 'ALWAYS',
                    bgColor: '#ff3b30'
                  }
                };
              } else {
                marker = {
                  id: index + 1,
                  latitude: vehicle.latitude,
                  longitude: vehicle.longitude,
                  width: 30,
                  height: 30,
                  callout: {
                    content: `${vehicle.name} (${vehicle.battery}%)`,
                    color: '#000000',
                    fontSize: 12,
                    borderRadius: 5,
                    padding: 5,
                    display: 'BYCLICK'
                  }
                };
              }
              
              markers.push(marker);
            }
          });
          
          // 如果没有获取到数据，使用模拟数据
          if (vehicles.length === 0) {
            console.log('API返回数据为空，使用模拟数据');
            this.loadMockData();
          } else {
            that.setData({
              nearbyVehicles: vehicles,
              markers: markers
            });
          }
          
          wx.hideLoading();
          resolve();
        })
        .catch((error) => {
          console.error('获取车辆位置失败:', error);
          wx.hideLoading();
          
          // API调用失败，使用模拟数据
          console.log('API调用失败，使用模拟数据');
          this.loadMockData();
          resolve();
        });
    });
  },

  // 获取单个车辆位置
  getVehicleLocation: function(vehicleId) {
    return vehicleLocationApi.getVehicleLocation(vehicleId)
      .then((response) => {
        console.log(`获取车辆 ${vehicleId} 位置成功:`, response);
        return response.data;
      })
      .catch((error) => {
        console.error(`获取车辆 ${vehicleId} 位置失败:`, error);
        throw error;
      });
  },

  // 加载模拟数据（网络不可用时）
  loadMockData: function() {
    const vehicles = [
      {
        id: '862225078009800',
        name: '武汉LC008',
        battery: 100,
        distance: 120,
        latitude: 30.5236,
        longitude: 114.3896,
        license_plate: '鄂A12346',
        model: '智能电动车',
        status: 'available'
      },
      {
        id: 'LC009',
        name: '武汉LC009',
        battery: 85,
        distance: 350,
        latitude: 30.5328,
        longitude: 114.3567,
        license_plate: '鄂A12347',
        model: '智能电动车',
        status: 'available'
      },
      {
        id: 'LC010',
        name: '武汉LC010',
        battery: 75,
        distance: 520,
        latitude: 30.5180,
        longitude: 114.3950,
        license_plate: '鄂A12348',
        model: '智能电动车',
        status: 'available'
      },
      {
        id: 'LC011',
        name: '武汉LC011',
        battery: 60,
        distance: 780,
        latitude: 30.5300,
        longitude: 114.3800,
        license_plate: '鄂A12349',
        model: '智能电动车',
        status: 'available'
      }
    ];
    
    const markers = vehicles.map((vehicle, index) => {
      // 如果是第一个车辆（武汉LC008），使用特殊标记样式
      if (vehicle.id === '862225078009800') {
        return {
          id: index + 1,
          latitude: vehicle.latitude,
          longitude: vehicle.longitude,
          width: 40,
          height: 40,
          callout: {
            content: `${vehicle.name} - 武汉理工大学创新创业园 (${vehicle.battery}%)`,
            color: '#ffffff',
            fontSize: 12,
            borderRadius: 5,
            padding: 5,
            display: 'ALWAYS',
            bgColor: '#ff3b30'
          }
        };
      } else {
        return {
          id: index + 1,
          latitude: vehicle.latitude,
          longitude: vehicle.longitude,
          width: 30,
          height: 30,
          callout: {
            content: `${vehicle.name} (${vehicle.battery}%)`,
            color: '#000000',
            fontSize: 12,
            borderRadius: 5,
            padding: 5,
            display: 'BYCLICK'
          }
        };
      }
    });
    
    // 如果有预设位置标记，保留它
    const presetMarker = this.data.markers.find(marker => marker.id === 'preset-location');
    if (presetMarker) {
      markers.unshift(presetMarker);
    }
    
    this.setData({
      nearbyVehicles: vehicles,
      markers: markers
    });
  },

  // 地图加载成功
  handleMapLoad: function(e) {
    console.log('地图加载成功:', e);
    this.setData({
      mapLoadError: false,
      mapLoading: false
    });
  },

  // 地图加载错误
  handleMapError: function(error, context) {
    console.warn('地图错误:', context, error);
    
    // 根据错误类型显示不同的提示
    let message = '地图加载失败，请检查网络';
    
    if (error.errMsg && error.errMsg.includes('DNS')) {
      message = '网络连接异常，请检查网络设置';
    } else if (error.errMsg && error.errMsg.includes('timeout')) {
      message = '请求超时，请稍后重试';
    } else if (error.errMsg && error.errMsg.includes('fail')) {
      message = '地图服务暂时不可用';
    }
    
    this.setData({
      mapLoadError: true,
      mapLoading: false
    });
    
    wx.showToast({
      title: message,
      icon: 'none',
      duration: 2000
    });
  },

  // 重新加载地图
  retryLoadMap: function() {
    console.log('重新加载地图');
    this.initializeMap();
  },

  // 搜索输入
  onSearchInput: function(e) {
    this.setData({
      searchKeyword: e.detail.value
    });
    
    // 可以在这里实现实时搜索
    if (e.detail.value.length > 0) {
      this.searchLocation(e.detail.value);
    }
  },

  // 搜索位置
  searchLocation: function(keyword) {
    const that = this;
    
    // 显示加载提示
    wx.showLoading({
      title: '搜索中...',
    });
    
    // 使用微信内置地图选择功能替代腾讯地图API
    wx.chooseLocation({
      success: function(res) {
        console.log('选择位置成功:', res);
        wx.hideLoading();
        
        // 更新地图中心位置
        that.setData({
          latitude: res.latitude,
          longitude: res.longitude,
          searchKeyword: res.name || keyword
        });
        
        // 可以在这里添加标记点
        const newMarker = {
          id: Date.now(),
          latitude: res.latitude,
          longitude: res.longitude,
          width: 30,
          height: 30,
          callout: {
            content: res.name || '选择的位置',
            color: '#000000',
            fontSize: 12,
            borderRadius: 5,
            padding: 5,
            display: 'BYCLICK'
          }
        };
        
        that.setData({
          markers: [...that.data.markers, newMarker]
        });
      },
      fail: function(err) {
        console.log('选择位置失败:', err);
        wx.hideLoading();
        
        // 显示用户友好的错误提示
        wx.showToast({
          title: '搜索功能暂时不可用，请稍后重试',
          icon: 'none',
          duration: 2000
        });
      }
    });
  },

  // 标记点点击事件
  markerTap: function(e) {
    const markerId = e.markerId;
    
    // 如果是预设位置标记
    if (markerId === 'preset-location') {
      const presetLocation = this.data.currentPresetLocation;
      if (presetLocation) {
        wx.showModal({
          title: presetLocation.name,
          content: presetLocation.description,
          showCancel: false,
          confirmText: '知道了'
        });
      }
      return;
    }
    
    const vehicle = this.data.nearbyVehicles[markerId - 1];
    
    if (!vehicle) {
      console.log('未找到对应的车辆信息');
      return;
    }
    
    wx.showActionSheet({
      itemList: ['查看详情', '导航到这里', '立即用车'],
      success: function(res) {
        if (res.tapIndex === 0) {
          // 查看详情
          wx.navigateTo({
            url: `/pages/index/index?id=${vehicle.id}`
          });
        } else if (res.tapIndex === 1) {
          // 导航到这里
          wx.openLocation({
            latitude: vehicle.latitude,
            longitude: vehicle.longitude,
            name: vehicle.name,
            scale: 18
          });
        } else if (res.tapIndex === 2) {
          // 立即用车
          wx.navigateTo({
            url: `/pages/index/index?id=${vehicle.id}&action=start`
          });
        }
      }
    });
  },

  // 选择车辆
  selectVehicle: function(e) {
    const vehicleId = e.currentTarget.dataset.id;
    
    // 跳转到车辆详情页
    wx.navigateTo({
      url: `/pages/index/index?id=${vehicleId}`
    });
  },

  // 移动到当前位置（优化版）
  moveToLocation: function() {
    if (!this.data.locationPermissionGranted) {
      this.requestLocationPermission();
      return;
    }
    
    // 显示重新定位提示
    wx.showLoading({
      title: '重新定位中...',
      mask: true
    });
    
    // 重新获取位置
    this.getUserLocation()
      .then(() => {
        wx.hideLoading();
        
        // 设置地图中心为当前位置
        this.mapCtx = wx.createMapContext('map');
        this.mapCtx.moveToLocation();
        
        // 显示定位信息
        let locationInfo = '已移动到当前位置';
        if (this.data.locationMethod === 'gps') {
          locationInfo = 'GPS定位成功';
        } else if (this.data.locationMethod === 'network') {
          locationInfo = '网络定位成功';
        }
        
        wx.showToast({
          title: locationInfo,
          icon: 'success',
          duration: 2000
        });
      })
      .catch((error) => {
        wx.hideLoading();
        console.error('重新定位失败:', error);
        
        wx.showToast({
          title: '定位失败，请检查权限',
          icon: 'none',
          duration: 2000
        });
      });
  },

  // 放大地图
  zoomIn: function() {
    if (this.data.scale < 20) {
      this.setData({
        scale: this.data.scale + 1
      });
    }
  },

  // 缩小地图
  zoomOut: function() {
    if (this.data.scale > 5) {
      this.setData({
        scale: this.data.scale - 1
      });
    }
  },

  // 添加网络状态检查
  checkNetworkStatus: function() {
    wx.getNetworkType({
      success: (res) => {
        console.log('当前网络类型:', res.networkType);
        
        this.setData({
          networkAvailable: res.networkType !== 'none'
        });
        
        if (res.networkType === 'none') {
          wx.showToast({
            title: '网络连接不可用',
            icon: 'none',
            duration: 2000
          });
        }
      }
    });
  }
}); 