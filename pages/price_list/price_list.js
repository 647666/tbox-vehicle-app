// pages/price_list/price_list.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    currentTab: 0,
    maintenanceItems: [
      {
        id: 1,
        name: '标准保养',
        desc: '包括检查/调整刹车、更换齿轮油等',
        price: '99'
      },
      {
        id: 2,
        name: '高级保养',
        desc: '标准保养基础上增加电路系统检测',
        price: '159'
      },
      {
        id: 3,
        name: '深度保养',
        desc: '电池检测、控制器检测、全车检查',
        price: '199'
      },
      {
        id: 4,
        name: '轮胎养护',
        desc: '轮胎气压检测、轮胎清洗',
        price: '39'
      },
      {
        id: 5,
        name: '电机保养',
        desc: '电机清洁、润滑、防水处理',
        price: '89'
      }
    ],
    repairItems: [
      {
        id: 1,
        name: '电池故障',
        desc: '检测修复电池充放电问题',
        price: '50-200'
      },
      {
        id: 2,
        name: '电机故障',
        desc: '电机不转或转速异常修复',
        price: '150-300'
      },
      {
        id: 3,
        name: '控制器故障',
        desc: '控制器参数校准与修复',
        price: '150-250'
      },
      {
        id: 4,
        name: '刹车系统故障',
        desc: '刹车调整、更换刹车片等',
        price: '50-150'
      },
      {
        id: 5,
        name: '灯光故障',
        desc: '大灯、尾灯、转向灯维修',
        price: '30-100'
      }
    ],
    partsItems: [
      {
        id: 1,
        name: '电池组',
        desc: '48V/60V锂电池组',
        price: '800-1500'
      },
      {
        id: 2,
        name: '控制器',
        desc: '48V/60V控制器',
        price: '300-500'
      },
      {
        id: 3,
        name: '电机',
        desc: '48V/60V电机',
        price: '400-800'
      },
      {
        id: 4,
        name: '轮胎',
        desc: '前/后轮胎',
        price: '80-150'
      },
      {
        id: 5,
        name: '刹车片',
        desc: '一对刹车片',
        price: '50-100'
      },
      {
        id: 6,
        name: '仪表盘',
        desc: '数字式仪表盘',
        price: '200-350'
      }
    ]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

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
  },

  // 导航到报修页面
  navigateToRepair: function() {
    wx.switchTab({
      url: '/pages/repair/repair'
    });
  }
})