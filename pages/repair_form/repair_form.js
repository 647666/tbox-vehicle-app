Page({
  data: {
    name: '',
    phone: '',
    address: '',
    vehicleTypes: ['T1智能电动车', 'T2智能电动车', 'T3智能电动车', 'T4智能电动车', '其他车型'],
    vehicleType: '',
    faultTypes: ['电池问题', '电机问题', '刹车系统', '车锁故障', '仪表盘故障', '灯光故障', '其他故障'],
    faultType: '',
    description: '',
    today: '',
    endDate: '',
    date: '',
    timeSlots: ['上午 (8:00-12:00)', '下午 (13:00-17:00)', '晚上 (18:00-20:00)'],
    timeSlot: ''
  },

  onLoad: function(options) {
    // 获取传递的地址
    if (options.address) {
      this.setData({
        address: decodeURIComponent(options.address)
      });
    }
    
    // 设置当前日期和结束日期（30天后）
    const now = new Date();
    const today = this.formatDate(now);
    
    const end = new Date();
    end.setDate(end.getDate() + 30);
    const endDate = this.formatDate(end);
    
    this.setData({
      today: today,
      endDate: endDate
    });
  },

  // 输入姓名
  inputName: function(e) {
    this.setData({
      name: e.detail.value
    });
  },

  // 输入电话
  inputPhone: function(e) {
    this.setData({
      phone: e.detail.value
    });
  },

  // 选择地址
  chooseAddress: function() {
    const that = this;
    wx.chooseLocation({
      success: function(res) {
        that.setData({
          address: res.address
        });
      }
    });
  },

  // 选择车型
  selectVehicleType: function(e) {
    const index = e.detail.value;
    this.setData({
      vehicleType: this.data.vehicleTypes[index]
    });
  },

  // 选择故障类型
  selectFaultType: function(e) {
    const index = e.detail.value;
    this.setData({
      faultType: this.data.faultTypes[index]
    });
  },

  // 输入故障描述
  inputDescription: function(e) {
    this.setData({
      description: e.detail.value
    });
  },

  // 选择日期
  selectDate: function(e) {
    this.setData({
      date: e.detail.value
    });
  },

  // 选择时间段
  selectTimeSlot: function(e) {
    const index = e.detail.value;
    this.setData({
      timeSlot: this.data.timeSlots[index]
    });
  },

  // 格式化日期
  formatDate: function(date) {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  // 提交表单
  submitForm: function() {
    // 表单验证
    if (!this.validateForm()) {
      return;
    }
    
    wx.showLoading({
      title: '提交中...',
    });
    
    // 模拟提交过程
    setTimeout(() => {
      wx.hideLoading();
      
      wx.showModal({
        title: '提交成功',
        content: '您的报修信息已提交，我们将尽快安排师傅上门服务',
        showCancel: false,
        success: function(res) {
          if (res.confirm) {
            // 返回上一页
            wx.navigateBack();
          }
        }
      });
    }, 1500);
  },

  // 表单验证
  validateForm: function() {
    if (!this.data.name) {
      wx.showToast({
        title: '请输入姓名',
        icon: 'none'
      });
      return false;
    }
    
    if (!this.data.phone) {
      wx.showToast({
        title: '请输入联系电话',
        icon: 'none'
      });
      return false;
    }
    
    if (!/^1\d{10}$/.test(this.data.phone)) {
      wx.showToast({
        title: '请输入有效的手机号码',
        icon: 'none'
      });
      return false;
    }
    
    if (!this.data.address) {
      wx.showToast({
        title: '请选择服务地址',
        icon: 'none'
      });
      return false;
    }
    
    if (!this.data.vehicleType) {
      wx.showToast({
        title: '请选择车型',
        icon: 'none'
      });
      return false;
    }
    
    if (!this.data.faultType) {
      wx.showToast({
        title: '请选择故障类型',
        icon: 'none'
      });
      return false;
    }
    
    if (!this.data.date) {
      wx.showToast({
        title: '请选择预约日期',
        icon: 'none'
      });
      return false;
    }
    
    if (!this.data.timeSlot) {
      wx.showToast({
        title: '请选择预约时间',
        icon: 'none'
      });
      return false;
    }
    
    return true;
  }
}); 