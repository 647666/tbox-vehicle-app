Page({
  data: {
    totalMileage: '6562.15',
    recordList: [
      {
        id: 1,
        date: '2023-03-01',
        startTime: '08:30',
        endTime: '09:15',
        distance: '5.2'
      },
      {
        id: 2,
        date: '2023-02-28',
        startTime: '18:20',
        endTime: '19:05',
        distance: '4.8'
      },
      {
        id: 3,
        date: '2023-02-27',
        startTime: '12:10',
        endTime: '12:40',
        distance: '3.5'
      },
      {
        id: 4,
        date: '2023-02-26',
        startTime: '07:45',
        endTime: '08:30',
        distance: '5.0'
      },
      {
        id: 5,
        date: '2023-02-25',
        startTime: '17:30',
        endTime: '18:15',
        distance: '4.6'
      }
    ],
    hasMoreRecords: true,
    page: 1,
    pageSize: 5,
    vehicleId: ''
  },

  onLoad: function(options) {
    if (options.vehicleId) {
      this.setData({
        vehicleId: options.vehicleId
      });
      
      // 可以根据vehicleId加载骑行记录
      this.loadMileageRecords(options.vehicleId);
    }
  },

  // 加载骑行记录
  loadMileageRecords: function(vehicleId) {
    // 这里可以调用API获取骑行记录
    // 目前使用模拟数据
  },

  // 查看记录详情
  viewRecordDetail: function(e) {
    const recordId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/pages/record_detail/record_detail?id=' + recordId
    });
  },

  // 加载更多记录
  loadMoreRecords: function() {
    wx.showLoading({
      title: '加载中...',
    });
    
    // 模拟加载更多
    setTimeout(() => {
      const newPage = this.data.page + 1;
      
      // 模拟新数据
      const newRecords = [
        {
          id: 6 + (newPage - 2) * 5,
          date: '2023-02-24',
          startTime: '08:30',
          endTime: '09:10',
          distance: '4.2'
        },
        {
          id: 7 + (newPage - 2) * 5,
          date: '2023-02-23',
          startTime: '18:00',
          endTime: '18:40',
          distance: '3.9'
        },
        {
          id: 8 + (newPage - 2) * 5,
          date: '2023-02-22',
          startTime: '12:30',
          endTime: '13:00',
          distance: '3.1'
        },
        {
          id: 9 + (newPage - 2) * 5,
          date: '2023-02-21',
          startTime: '07:30',
          endTime: '08:10',
          distance: '4.5'
        },
        {
          id: 10 + (newPage - 2) * 5,
          date: '2023-02-20',
          startTime: '17:45',
          endTime: '18:20',
          distance: '3.8'
        }
      ];
      
      // 如果是第3页，则没有更多数据
      const hasMore = newPage < 3;
      
      this.setData({
        recordList: [...this.data.recordList, ...newRecords],
        page: newPage,
        hasMoreRecords: hasMore
      });
      
      wx.hideLoading();
    }, 1000);
  }
}); 