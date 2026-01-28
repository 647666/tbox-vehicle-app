// pages/order_list/order_list.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    currentTab: 0, // 0=全部, 1=待接单, 2=维修中, 3=已完成
    orderList: [
      {
        id: 1,
        orderNumber: 'WX2023060101',
        status: 'pending',
        statusText: '待接单',
        repairType: '电池问题',
        vehicleModel: 'T2智能电动车',
        appointmentTime: '2023-06-05 上午',
        address: '武汉市武昌区武昌区南湖江南庭园(文荟街北100米)',
        createTime: '2023-06-01 14:30'
      },
      {
        id: 2,
        orderNumber: 'WX2023053001',
        status: 'processing',
        statusText: '维修中',
        repairType: '电机故障',
        vehicleModel: 'T1智能电动车',
        appointmentTime: '2023-06-02 下午',
        address: '武汉市洪山区光谷广场',
        createTime: '2023-05-30 10:15'
      },
      {
        id: 3,
        orderNumber: 'WX2023052501',
        status: 'completed',
        statusText: '已完成',
        repairType: '常规保养',
        vehicleModel: 'T3智能电动车',
        appointmentTime: '2023-05-28 上午',
        address: '武汉市江汉区解放公园',
        createTime: '2023-05-25 16:40'
      },
      {
        id: 4,
        orderNumber: 'WX2023052001',
        status: 'cancelled',
        statusText: '已取消',
        repairType: '轮胎更换',
        vehicleModel: 'T2智能电动车',
        appointmentTime: '2023-05-22 下午',
        address: '武汉市武昌区东湖',
        createTime: '2023-05-20 09:20'
      }
    ],
    filteredOrderList: []
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.filterOrders();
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

  // 切换选项卡
  switchTab: function(e) {
    const index = parseInt(e.currentTarget.dataset.index);
    this.setData({
      currentTab: index
    });
    
    this.filterOrders();
  },

  // 根据选项卡筛选订单
  filterOrders: function() {
    const { currentTab, orderList } = this.data;
    let filteredList = [];
    
    switch (currentTab) {
      case 0: // 全部
        filteredList = orderList;
        break;
      case 1: // 待接单
        filteredList = orderList.filter(order => order.status === 'pending');
        break;
      case 2: // 维修中
        filteredList = orderList.filter(order => order.status === 'processing');
        break;
      case 3: // 已完成
        filteredList = orderList.filter(order => order.status === 'completed');
        break;
    }
    
    this.setData({
      filteredOrderList: filteredList
    });
  },

  // 查看订单详情
  viewOrderDetail: function(e) {
    const orderId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/order_detail/order_detail?id=${orderId}`
    });
  },

  // 取消订单
  cancelOrder: function(e) {
    const orderId = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认取消',
      content: '确定要取消该报修订单吗？',
      success: (res) => {
        if (res.confirm) {
          // 模拟取消订单
          const orderList = this.data.orderList.map(order => {
            if (order.id === orderId) {
              return {
                ...order,
                status: 'cancelled',
                statusText: '已取消'
              };
            }
            return order;
          });
          
          this.setData({
            orderList: orderList
          }, () => {
            this.filterOrders();
            
            wx.showToast({
              title: '订单已取消',
              icon: 'success'
            });
          });
        }
      }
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

  // 导航到报修页面
  navigateToRepair: function() {
    wx.switchTab({
      url: '/pages/repair/repair'
    });
  }
})