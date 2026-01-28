// repair.js
import { checkPageLoginStatus } from '../../utils/auth.js';

Page({
  data: {
    hasLogin: false,
    userInfo: null,
    phoneNumber: '',
    serviceTypes: [
      {
        id: 1,
        name: '常规保养',
        iconUrl: '/assets/icons/settings.png'
      },
      {
        id: 2,
        name: '故障维修',
        iconUrl: '/assets/icons/repair.png'
      },
      {
        id: 3,
        name: '电池更换',
        iconUrl: '/assets/icons/battery.png'
      },
      {
        id: 4,
        name: '轮胎更换',
        iconUrl: '/assets/icons/vehicle.png'
      }
    ],
    vehicleModels: ['T1智能电动车', 'T2智能电动车', 'T3智能电动车', 'T4智能电动车'],
    modelIndex: null,
    timeSlots: ['上午 9:00-12:00', '下午 13:00-17:00', '晚上 18:00-20:00'],
    timeSlotIndex: null,
    date: '',
    faultDesc: '',
    contactName: '',
    contactPhone: '',
    address: '',
    latitude: 30.52,  // 设置默认位置为武汉（中国中部城市）
    longitude: 114.31,
    selectedServiceType: null,
    scale: 15,
    markers: [],
    technicianCount: 3,
    technicians: [
      {
        id: 1,
        name: '张师傅',
        avatar: '/assets/icons/technician1.png',
        rating: 4.9
      },
      {
        id: 2,
        name: '李师傅',
        avatar: '/assets/icons/technician2.png',
        rating: 4.8
      },
      {
        id: 3,
        name: '王师傅',
        avatar: '/assets/icons/technician3.png',
        rating: 4.7
      }
    ],
    repairPoints: [],
    serviceAddress: '武汉市武昌区武昌区南湖江南庭园(文荟街北100米)'
  },

  onLoad: function() {
    // 获取用户位置
    this.getUserLocation();
    
    // 初始化地图标记点
    this.initMarkers();
  },

  onShow: function() {
    // 页面显示时检查登录状态
    checkPageLoginStatus(this);
  },

  // 获取用户位置
  getUserLocation: function() {
    const that = this;
    wx.getLocation({
      type: 'gcj02',
      success: function(res) {
        that.setData({
          latitude: res.latitude,
          longitude: res.longitude
        });
        
        // 更新附近维修师傅和维修点
        that.findNearbyTechnicians(res.latitude, res.longitude);
        that.findNearbyRepairPoints(res.latitude, res.longitude);
        
        // 更新标记点
        that.initMarkers();
      },
      fail: function() {
        wx.showToast({
          title: '获取位置失败',
          icon: 'none'
        });
        // 获取位置失败时使用默认位置的标记点
        that.initMarkers();
      }
    });
  },

  // 初始化地图标记点
  initMarkers: function() {
    // 设置当前位置标记
    let markers = [{
      id: 0,
      latitude: this.data.latitude || 30.52,
      longitude: this.data.longitude || 114.31,
      width: 40,
      height: 40,
      iconPath: '/assets/icons/location.png',
      callout: {
        content: '当前位置',
        color: '#ffffff',
        fontSize: 12,
        borderRadius: 4,
        bgColor: '#c20c0c',
        padding: 6,
        display: 'ALWAYS'
      }
    }];
    
    this.setData({
      markers: markers
    });
  },

  // 查找附近维修师傅
  findNearbyTechnicians: function(latitude, longitude) {
    // 模拟数据 - 实际应用中应该调用API获取附近维修师傅数据
    const that = this;
    
    // 假设已有维修师傅数据
    const technicianMarkers = this.data.technicians.map((tech, index) => {
      // 生成附近随机位置
      const offset = 0.01 * Math.random();
      const direction = Math.random() > 0.5 ? 1 : -1;
      
      return {
        id: 100 + index,
        latitude: latitude + offset * direction * 0.5,
        longitude: longitude + offset * direction,
        width: 50,
        height: 50,
        iconPath: tech.avatar,
        callout: {
          content: `${tech.name}\n评分：${tech.rating}`,
          color: '#333333',
          fontSize: 12,
          borderRadius: 4,
          bgColor: '#ffffff',
          padding: 6,
          display: 'BYCLICK'
        }
      };
    });
    
    this.setData({
      markers: [...this.data.markers, ...technicianMarkers]
    });
  },

  // 查找附近维修点
  findNearbyRepairPoints: function(latitude, longitude) {
    // 模拟数据 - 实际应用中应该调用API获取附近维修点数据
    const that = this;
    
    // 假设这里是空的，与图片中显示一致
    this.setData({
      repairPoints: []
    });
  },

  // 地图区域改变事件
  onMapRegionChange: function(e) {
    if (e.type === 'end' && e.causedBy === 'drag') {
      // 当用户拖动地图结束时，可以刷新附近维修师傅和维修点
    }
  },

  // 显示价目表
  showPriceList: function() {
    wx.navigateTo({
      url: '/pages/price_list/price_list'
    });
  },

  // 显示常见问题
  showFAQ: function() {
    wx.navigateTo({
      url: '/pages/faq/faq'
    });
  },

  // 显示报修订单列表
  showOrderList: function() {
    wx.navigateTo({
      url: '/pages/order_list/order_list'
    });
  },

  // 联系客服
  contactCustomerService: function() {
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

  // 编辑地址
  editAddress: function() {
    const that = this;
    wx.chooseLocation({
      success: function(res) {
        that.setData({
          serviceAddress: res.address,
          latitude: res.latitude,
          longitude: res.longitude
        });
        
        // 更新当前位置标记
        let markers = that.data.markers;
        markers[0].latitude = res.latitude;
        markers[0].longitude = res.longitude;
        
        that.setData({
          markers: markers
        });
        
        // 更新附近维修师傅和维修点
        that.findNearbyTechnicians(res.latitude, res.longitude);
        that.findNearbyRepairPoints(res.latitude, res.longitude);
      }
    });
  },

  // 提交报修订单
  submitRepairOrder: function() {
    wx.navigateTo({
      url: '/pages/repair_form/repair_form?address=' + encodeURIComponent(this.data.serviceAddress)
    });
  },

  // 选择服务类型
  selectServiceType: function(e) {
    const serviceTypeId = e.currentTarget.dataset.id;
    this.setData({
      selectedServiceType: serviceTypeId
    });
    
    wx.showToast({
      title: '已选择服务类型',
      icon: 'success'
    });
  },

  // 选择车辆型号
  bindModelChange: function(e) {
    this.setData({
      modelIndex: e.detail.value
    });
  },

  // 选择日期
  bindDateChange: function(e) {
    this.setData({
      date: e.detail.value
    });
  },

  // 选择时间段
  bindTimeSlotChange: function(e) {
    this.setData({
      timeSlotIndex: e.detail.value
    });
  },

  // 故障描述输入
  bindFaultDescInput: function(e) {
    this.setData({
      faultDesc: e.detail.value
    });
  },

  // 联系人姓名输入
  bindContactNameInput: function(e) {
    this.setData({
      contactName: e.detail.value
    });
  },

  // 联系电话输入
  bindContactPhoneInput: function(e) {
    this.setData({
      contactPhone: e.detail.value
    });
  },

  // 选择地址
  chooseLocation: function() {
    const that = this;
    wx.chooseLocation({
      success: function(res) {
        that.setData({
          address: res.address,
          latitude: res.latitude,
          longitude: res.longitude
        });
      },
      fail: function() {
        wx.showToast({
          title: '获取位置失败',
          icon: 'none'
        });
      }
    });
  },

  // 重置表单
  resetForm: function() {
    this.setData({
      modelIndex: null,
      timeSlotIndex: null,
      date: '',
      faultDesc: '',
      contactName: '',
      contactPhone: '',
      address: '',
      latitude: null,
      longitude: null,
      selectedServiceType: null
    });
  }
}); 