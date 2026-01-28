// shared_vehicle.js
Page({
  data: {
    vehicleName: '武汉LC008',
    ownerName: '张三',
    vehicleId: ''
  },

  onLoad: function(options) {
    if (options.id) {
      this.setData({
        vehicleId: options.id
      });
      
      // 可以根据vehicleId加载车辆信息
      this.loadVehicleInfo(options.id);
    }
  },

  // 加载车辆信息
  loadVehicleInfo: function(vehicleId) {
    // 这里可以调用API获取车辆信息
    // 目前使用模拟数据
    wx.showLoading({
      title: '加载中...',
    });
    
    setTimeout(() => {
      wx.hideLoading();
    }, 500);
  },

  // 接受邀请
  acceptInvitation: function() {
    wx.showLoading({
      title: '处理中...',
    });
    
    // 模拟处理过程
    setTimeout(() => {
      wx.hideLoading();
      
      wx.showModal({
        title: '接受成功',
        content: '您已成功接受邀请，现在可以使用该车辆了',
        showCancel: false,
        success: (res) => {
          if (res.confirm) {
            // 跳转到首页
            wx.switchTab({
              url: '/pages/index/index'
            });
          }
        }
      });
    }, 1500);
  },

  // 拒绝邀请
  cancelInvitation: function() {
    wx.showModal({
      title: '确认拒绝',
      content: '确定要拒绝该邀请吗？',
      success: (res) => {
        if (res.confirm) {
          wx.navigateBack();
        }
      }
    });
  }
}); 