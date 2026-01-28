// auto_lock.js
Page({
  data: {
    autoLockTime: 3,
    originalTime: 3,
    vehicleId: ''
  },

  onLoad: function(options) {
    // 获取传递的时间值
    if (options.time) {
      const time = parseInt(options.time);
      this.setData({
        autoLockTime: time,
        originalTime: time
      });
    }
    
    if (options.vehicleId) {
      this.setData({
        vehicleId: options.vehicleId
      });
    }
  },

  // 选择时间
  selectTime: function(e) {
    const time = parseInt(e.currentTarget.dataset.time);
    this.setData({
      autoLockTime: time
    });
  },

  // 保存设置
  saveAutoLockTime: function() {
    // 如果时间没有变化，直接返回
    if (this.data.autoLockTime === this.data.originalTime) {
      wx.navigateBack();
      return;
    }
    
    wx.showLoading({
      title: '保存中...',
    });
    
    // 模拟保存过程
    setTimeout(() => {
      wx.hideLoading();
      
      wx.showToast({
        title: '设置成功',
        icon: 'success',
        success: () => {
          // 返回上一页并传递更新后的时间值
          setTimeout(() => {
            const pages = getCurrentPages();
            const prevPage = pages[pages.length - 2];
            
            // 更新上一页的数据
            prevPage.setData({
              autoLockTime: this.data.autoLockTime
            });
            
            wx.navigateBack();
          }, 1500);
        }
      });
    }, 1000);
  }
}); 