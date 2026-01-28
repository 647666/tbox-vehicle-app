// pages/faq/faq.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    faqList: [
      {
        id: 1,
        question: '上门维修服务区域有哪些？',
        answer: '目前我们的上门维修服务覆盖武汉市主城区，包括武昌区、汉口区、汉阳区等。其他区域可能需要额外收取远程服务费，具体可咨询客服。',
        isOpen: false
      },
      {
        id: 2,
        question: '上门维修需要多长时间？',
        answer: '通常情况下，维修师傅会在您预约时间的半小时内到达。如遇特殊情况，我们会提前与您联系，请保持手机畅通。',
        isOpen: false
      },
      {
        id: 3,
        question: '维修费用如何计算？',
        answer: '维修费用包括上门费、检测费、维修费和配件费。标准上门检测费为30元，如确认维修则免收。具体维修费用根据故障类型而定，维修前会提供详细报价，确认后再进行维修。',
        isOpen: false
      },
      {
        id: 4,
        question: '维修后有保修吗？',
        answer: '我们对维修服务提供30天的保修期，配件更换提供3-6个月的保修期（不同配件保修期不同）。保修期内因同一故障导致的问题，我们将免费进行维修。',
        isOpen: false
      },
      {
        id: 5,
        question: '如何支付维修费用？',
        answer: '维修完成后，您可以通过微信、支付宝或现金方式支付费用。我们的维修师傅会提供电子收据或纸质收据。',
        isOpen: false
      },
      {
        id: 6,
        question: '预约后可以取消吗？',
        answer: '您可以在预约时间前2小时取消预约，不会产生任何费用。如在预约时间2小时内取消，可能会收取少量的调度费用。',
        isOpen: false
      },
      {
        id: 7,
        question: '维修师傅都是专业的吗？',
        answer: '是的，我们所有的维修师傅都经过专业培训和认证，拥有丰富的电动车维修经验，能够处理各种常见故障问题。',
        isOpen: false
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

  // 切换问题答案显示状态
  toggleAnswer: function(e) {
    const id = e.currentTarget.dataset.id;
    const faqList = this.data.faqList.map(item => {
      if (item.id === id) {
        return {
          ...item,
          isOpen: !item.isOpen
        };
      }
      return item;
    });
    
    this.setData({
      faqList: faqList
    });
  },

  // 拨打客服电话
  callCustomerService: function() {
    wx.makePhoneCall({
      phoneNumber: '400-123-4567',
      success: function() {
        console.log('拨打电话成功');
      },
      fail: function() {
        console.log('拨打电话失败');
      }
    });
  }
})