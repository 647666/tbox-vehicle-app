Page({
  data: {
    isVehicleStarted: false
  },
  
  onPowerSlideSuccess: function() {
    this.setData({
      isVehicleStarted: true
    });
    wx.showToast({
      title: '车辆已启动',
      icon: 'success',
      duration: 2000
    });
  },
  
  onSeatHeaterClick: function() {
    if (this.data.isVehicleStarted) {
      wx.showToast({
        title: '坐垫开启成功',
        icon: 'success',
        duration: 2000
      });
    } else {
      wx.showToast({
        title: '请先启动车辆',
        icon: 'none',
        duration: 2000
      });
    }
  }
}); 