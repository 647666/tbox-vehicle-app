// battery_calibration.js
Page({
  data: {
    voltage: 72,
    originalVoltage: 72,
    vehicleId: ''
  },

  onLoad: function(options) {
    // 获取传递的电压值
    if (options.voltage) {
      const voltage = parseFloat(options.voltage);
      this.setData({
        voltage: voltage,
        originalVoltage: voltage
      });
    }
    
    if (options.vehicleId) {
      this.setData({
        vehicleId: options.vehicleId
      });
    }
  },

  // 电压值变化
  onVoltageChange: function(e) {
    this.setData({
      voltage: e.detail.value
    });
  },

  // 保存校准
  saveVoltage: function() {
    // 如果电压没有变化，直接返回
    if (this.data.voltage === this.data.originalVoltage) {
      wx.navigateBack();
      return;
    }
    
    wx.showModal({
      title: '确认校准',
      content: `确定将电池电压校准为 ${this.data.voltage}V 吗？`,
      success: (res) => {
        if (res.confirm) {
          this.submitVoltageCalibration();
        }
      }
    });
  },

  // 提交电压校准
  submitVoltageCalibration: function() {
    wx.showLoading({
      title: '保存中...',
    });
    
    // 模拟保存过程
    setTimeout(() => {
      wx.hideLoading();
      
      wx.showToast({
        title: '校准成功',
        icon: 'success',
        success: () => {
          // 返回上一页并传递更新后的电压值
          setTimeout(() => {
            const pages = getCurrentPages();
            const prevPage = pages[pages.length - 2];
            
            // 更新上一页的数据
            prevPage.setData({
              batteryVoltage: this.data.voltage
            });
            
            wx.navigateBack();
          }, 1500);
        }
      });
    }, 1000);
  }
}); 