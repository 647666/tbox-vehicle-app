Page({
  data: {
    userInfo: '',
    phoneNumber: ''
  },

  onLoad: function() {
    // 获取用户信息
    const userInfo = wx.getStorageSync('userInfo');
    const phoneNumber = wx.getStorageSync('phoneNumber');
    
    if (userInfo && phoneNumber) {
      this.setData({
        userInfo: userInfo,
        phoneNumber: phoneNumber
      });
    }
  },

  // 返回上一页
  navigateBack: function() {
    wx.navigateBack();
  },

  // 导航到关于我们页面
  navigateToAbout: function() {
    wx.navigateTo({
      url: '/pages/about/about'
    });
  },

  // 导航到服务协议页面
  navigateToService: function() {
    wx.navigateTo({
      url: '/pages/terms/service_agreement'
    });
  },

  // 导航到地址管理页面
  navigateToAddress: function() {
    wx.navigateTo({
      url: '/pages/address/address_management'
    });
  },

  // 联系客服
  contactCustomerService: function() {
    wx.makePhoneCall({
      phoneNumber: '400-123-4567'
    });
  },

  // 退出登录
  logout: function() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          // 清除本地存储的用户信息
          wx.removeStorageSync('userInfo');
          wx.removeStorageSync('phoneNumber');
          
          // 通知个人中心页面更新状态
          const pages = getCurrentPages();
          const prevPage = pages[pages.length - 2]; // 获取上一页实例
          prevPage.logout(); // 调用上一页的logout方法
          
          // 返回上一页
          wx.navigateBack();
        }
      }
    });
  }
}); 