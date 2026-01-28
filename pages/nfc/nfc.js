// pages/nfc/nfc.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    redirect: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 检查是否需要重定向到nfc_management
    if (options.redirect) {
      this.setData({
        redirect: true
      });
    }
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    // 如果需要重定向，等待页面显示后立即重定向
    if (this.data.redirect) {
      wx.redirectTo({
        url: '/pages/nfc/nfc_management',
        fail: (err) => {
          console.error('重定向到NFC管理页面失败:', err);
          // 如果重定向失败，可以在这里提供一个按钮让用户手动跳转
          this.setData({
            redirectFailed: true
          });
        }
      });
    }
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },

  // 手动跳转到NFC管理页面
  goToNFCManagement: function() {
    wx.navigateTo({
      url: '/pages/nfc/nfc_management',
      fail: function(err) {
        wx.showToast({
          title: '无法访问NFC管理页面',
          icon: 'none'
        });
      }
    });
  }
})