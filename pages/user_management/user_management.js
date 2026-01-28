// user_management.js
Page({
  data: {
    userList: [
      {
        id: 1,
        name: '张三',
        avatarUrl: '/assets/icons/default-avatar.png',
        isOwner: true
      },
      {
        id: 2,
        name: '李四',
        avatarUrl: '/assets/icons/default-avatar.png',
        isOwner: false
      },
      {
        id: 3,
        name: '王五',
        avatarUrl: '/assets/icons/default-avatar.png',
        isOwner: false
      },
      {
        id: 4,
        name: '赵六',
        avatarUrl: '/assets/icons/default-avatar.png',
        isOwner: false
      }
    ],
    vehicleId: ''
  },

  onLoad: function(options) {
    if (options.vehicleId) {
      this.setData({
        vehicleId: options.vehicleId
      });
      
      // 可以根据vehicleId加载用户列表
      this.loadUserList(options.vehicleId);
    }
  },

  // 加载用户列表
  loadUserList: function(vehicleId) {
    // 这里可以调用API获取用户列表
    // 目前使用模拟数据
  },

  // 显示添加用户弹窗
  showAddUserModal: function() {
    if (this.data.userList.length >= 5) {
      wx.showModal({
        title: '提示',
        content: '最多只能添加5个用户',
        showCancel: false
      });
      return;
    }
    
    wx.showModal({
      title: '添加用户',
      content: '请选择添加用户的方式',
      confirmText: '微信好友',
      cancelText: '手动添加',
      success: (res) => {
        if (res.confirm) {
          // 选择微信好友
          this.shareToAddUser();
        } else if (res.cancel) {
          // 手动添加
          this.navigateToAddUser();
        }
      }
    });
  },

  // 分享给好友添加
  shareToAddUser: function() {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage']
    });
    
    wx.showToast({
      title: '请分享给好友',
      icon: 'success'
    });
  },

  // 跳转到手动添加用户页面
  navigateToAddUser: function() {
    wx.navigateTo({
      url: '/pages/add_user/add_user?vehicleId=' + this.data.vehicleId
    });
  },

  // 删除用户
  deleteUser: function(e) {
    const userId = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除该用户吗？',
      success: (res) => {
        if (res.confirm) {
          // 调用API删除用户
          this.removeUser(userId);
        }
      }
    });
  },

  // 移除用户
  removeUser: function(userId) {
    wx.showLoading({
      title: '删除中...',
    });
    
    // 模拟删除过程
    setTimeout(() => {
      // 过滤掉要删除的用户
      const newUserList = this.data.userList.filter(user => user.id !== userId);
      
      this.setData({
        userList: newUserList
      });
      
      wx.hideLoading();
      
      wx.showToast({
        title: '删除成功',
        icon: 'success'
      });
    }, 1000);
  },

  // 分享
  onShareAppMessage: function() {
    return {
      title: '邀请您使用我的电动车',
      path: '/pages/shared_invitation/shared_invitation?vehicleId=' + this.data.vehicleId,
      imageUrl: '/assets/icons/share-image.png'
    };
  }
}); 