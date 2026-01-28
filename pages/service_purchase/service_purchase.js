// service_purchase.js
Page({
  data: {
    expiryDate: '2026-03-21',
    selectedPackage: 4, // 默认选中12个月套餐
    packagePrice: '159.9',
    packages: [
      { id: 1, name: '1个月', price: '19.9' },
      { id: 2, name: '3个月', price: '49.9' },
      { id: 3, name: '6个月', price: '89.9' },
      { id: 4, name: '12个月', price: '159.9' }
    ],
    vehicleId: ''
  },

  onLoad: function(options) {
    if (options.vehicleId) {
      this.setData({
        vehicleId: options.vehicleId
      });
      
      // 可以根据vehicleId加载服务信息
      this.loadServiceInfo(options.vehicleId);
    }
    
    if (options.expiryDate) {
      this.setData({
        expiryDate: options.expiryDate
      });
    }
  },

  // 加载服务信息
  loadServiceInfo: function(vehicleId) {
    // 这里可以调用API获取服务信息
    // 目前使用模拟数据
  },

  // 选择套餐
  selectPackage: function(e) {
    const packageId = parseInt(e.currentTarget.dataset.id);
    const selectedPackage = this.data.packages.find(pkg => pkg.id === packageId);
    
    this.setData({
      selectedPackage: packageId,
      packagePrice: selectedPackage.price
    });
  },

  // 进行支付
  proceedToPayment: function() {
    wx.showLoading({
      title: '处理中...',
    });
    
    // 模拟支付过程
    setTimeout(() => {
      wx.hideLoading();
      
      // 调用微信支付
      wx.requestPayment({
        timeStamp: '' + Math.floor(Date.now() / 1000),
        nonceStr: Math.random().toString(36).substr(2, 15),
        package: 'prepay_id=wx123456789',
        signType: 'MD5',
        paySign: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        success: (res) => {
          // 支付成功
          this.handlePaymentSuccess();
        },
        fail: (res) => {
          // 支付失败
          if (res.errMsg !== 'requestPayment:fail cancel') {
            wx.showToast({
              title: '支付失败',
              icon: 'none'
            });
          }
        }
      });
      
      // 由于无法真正调用支付，这里直接模拟支付成功
      this.handlePaymentSuccess();
    }, 1000);
  },

  // 处理支付成功
  handlePaymentSuccess: function() {
    wx.showLoading({
      title: '处理订单...',
    });
    
    // 模拟处理订单
    setTimeout(() => {
      wx.hideLoading();
      
      // 计算新的到期日期
      let newExpiryDate = this.calculateNewExpiryDate();
      
      wx.showModal({
        title: '购买成功',
        content: `您已成功购买智能服务，服务有效期延长至 ${newExpiryDate}`,
        showCancel: false,
        success: (res) => {
          if (res.confirm) {
            // 更新上一页的数据
            const pages = getCurrentPages();
            const prevPage = pages[pages.length - 2];
            
            prevPage.setData({
              serviceExpiryDate: newExpiryDate
            });
            
            wx.navigateBack();
          }
        }
      });
    }, 1500);
  },

  // 计算新的到期日期
  calculateNewExpiryDate: function() {
    const currentDate = new Date(this.data.expiryDate);
    const packageId = this.data.selectedPackage;
    
    let monthsToAdd = 0;
    switch (packageId) {
      case 1:
        monthsToAdd = 1;
        break;
      case 2:
        monthsToAdd = 3;
        break;
      case 3:
        monthsToAdd = 6;
        break;
      case 4:
        monthsToAdd = 12;
        break;
    }
    
    currentDate.setMonth(currentDate.getMonth() + monthsToAdd);
    
    const year = currentDate.getFullYear();
    const month = (currentDate.getMonth() + 1).toString().padStart(2, '0');
    const day = currentDate.getDate().toString().padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  }
}); 