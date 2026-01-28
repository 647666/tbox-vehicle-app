// voice_control.js
Page({
  data: {
    startupSound: true,
    lockSound: true,
    alarmSound: true,
    findSound: true,
    volume: 80,
    vehicleId: ''
  },

  onLoad: function(options) {
    if (options.vehicleId) {
      this.setData({
        vehicleId: options.vehicleId
      });
      
      // 可以根据vehicleId加载声音设置
      this.loadSoundSettings(options.vehicleId);
    }
  },

  // 加载声音设置
  loadSoundSettings: function(vehicleId) {
    // 这里可以调用API获取声音设置
    // 目前使用模拟数据
    wx.showLoading({
      title: '加载中...',
    });
    
    setTimeout(() => {
      wx.hideLoading();
    }, 500);
  },

  // 切换启动声音
  toggleStartupSound: function(e) {
    this.setData({
      startupSound: e.detail.value
    });
    
    this.updateSoundSettings();
  },

  // 切换锁车声音
  toggleLockSound: function(e) {
    this.setData({
      lockSound: e.detail.value
    });
    
    this.updateSoundSettings();
  },

  // 切换警报声音
  toggleAlarmSound: function(e) {
    if (!e.detail.value) {
      // 如果要关闭警报声音，显示确认对话框
      wx.showModal({
        title: '确认关闭',
        content: '警报声音关闭后，车辆遇到异常情况将不会发出警报，可能影响安全，确定要关闭吗？',
        success: (res) => {
          if (res.confirm) {
            this.setData({
              alarmSound: false
            });
            
            this.updateSoundSettings();
          } else {
            this.setData({
              alarmSound: true
            });
          }
        }
      });
    } else {
      this.setData({
        alarmSound: true
      });
      
      this.updateSoundSettings();
    }
  },

  // 切换寻车声音
  toggleFindSound: function(e) {
    this.setData({
      findSound: e.detail.value
    });
    
    this.updateSoundSettings();
  },

  // 音量变化
  onVolumeChange: function(e) {
    this.setData({
      volume: e.detail.value
    });
    
    // 延迟更新，避免频繁调用
    if (this.volumeUpdateTimer) {
      clearTimeout(this.volumeUpdateTimer);
    }
    
    this.volumeUpdateTimer = setTimeout(() => {
      this.updateSoundSettings();
    }, 500);
  },

  // 更新声音设置
  updateSoundSettings: function() {
    // 这里可以调用API更新声音设置
    wx.showToast({
      title: '设置已更新',
      icon: 'success'
    });
  }
}); 