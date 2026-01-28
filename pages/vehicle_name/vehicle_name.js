Page({
  /**
   * 页面的初始数据
   */
  data: {
    inputName: '', // 输入的车辆名称
    originalName: '', // 原车辆名称
    vehicleId: '' // 车辆ID
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function(options) {
    // 获取传递过来的车辆名称和ID
    if (options.name && options.vehicleId) {
      this.setData({
        inputName: options.name,
        originalName: options.name,
        vehicleId: options.vehicleId
      });
      console.log('车辆名称页面接收参数:', options);
    }
  },

  // 输入框内容变化时触发
  onNameInput: function(e) {
    this.setData({
      inputName: e.detail.value
    });
  },

  // 点击取消按钮
  onCancel: function() {
    wx.navigateBack();
  },

  // 点击保存按钮
  onSave: function() {
    const newName = this.data.inputName.trim();
    
    // 检查名称是否为空
    if (!newName) {
      wx.showToast({
        title: '车辆名称不能为空',
        icon: 'none'
      });
      return;
    }
    
    // 检查名称是否变化
    if (newName === this.data.originalName) {
      wx.navigateBack();
      return;
    }
    
    // 显示保存中的加载提示
    wx.showLoading({
      title: '保存中...',
    });
    
    try {
      // 直接修改本地存储，避免依赖app方法
      // 1. 获取当前车辆
      let currentVehicle = wx.getStorageSync('currentVehicle') || {
        id: this.data.vehicleId,
        name: this.data.originalName
      };
      
      // 2. 获取所有车辆
      let vehicles = wx.getStorageSync('vehicles') || [{
        id: this.data.vehicleId,
        name: this.data.originalName
      }];
      
      // 3. 更新当前车辆名称
      if (currentVehicle.id === this.data.vehicleId) {
        currentVehicle.name = newName;
        wx.setStorageSync('currentVehicle', currentVehicle);
        console.log('已更新当前车辆名称:', newName);
      }
      
      // 4. 更新车辆列表中的车辆名称
      let updated = false;
      for (let i = 0; i < vehicles.length; i++) {
        if (vehicles[i].id === this.data.vehicleId) {
          vehicles[i].name = newName;
          updated = true;
          break;
        }
      }
      
      // 如果没找到匹配的车辆，添加一个新车辆
      if (!updated && this.data.vehicleId) {
        vehicles.push({
          id: this.data.vehicleId,
          name: newName
        });
      }
      
      // 保存更新后的车辆列表
      wx.setStorageSync('vehicles', vehicles);
      console.log('已更新车辆列表');
      
      // 5. 获取app实例并更新全局数据
      const app = getApp();
      if (app && app.globalData) {
        // 更新当前车辆
        if (app.globalData.currentVehicle && app.globalData.currentVehicle.id === this.data.vehicleId) {
          app.globalData.currentVehicle.name = newName;
        }
        
        // 更新车辆列表
        if (app.globalData.vehicles) {
          let globalUpdated = false;
          for (let i = 0; i < app.globalData.vehicles.length; i++) {
            if (app.globalData.vehicles[i].id === this.data.vehicleId) {
              app.globalData.vehicles[i].name = newName;
              globalUpdated = true;
              break;
            }
          }
          
          if (!globalUpdated) {
            app.globalData.vehicles.push({
              id: this.data.vehicleId,
              name: newName
            });
          }
        }
        
        console.log('已更新全局数据');
      }
      
      // 6. 手动更新所有已打开页面的数据
      const pages = getCurrentPages();
      
      for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        
        // 确保页面有setData方法
        if (page && page.setData) {
          console.log('更新页面:', page.route);
          
          // 更新profile页面
          if (page.route.includes('profile')) {
            page.setData({
              vehicleName: newName
            });
          }
          
          // 更新index页面
          if (page.route.includes('index')) {
            page.setData({
              vehicleName: newName
            });
          }
          
          // 更新vehicle_info页面
          if (page.route.includes('vehicle_info')) {
            page.setData({
              vehicleName: newName
            });
          }
          
          // 更新vehicle_management页面
          if (page.route.includes('vehicle_management') && page.data.vehicles) {
            const updatedVehicles = page.data.vehicles.map(v => {
              if (v.id === this.data.vehicleId || v.imei === this.data.vehicleId) {
                return {...v, name: newName};
              }
              return v;
            });
            
            page.setData({
              vehicles: updatedVehicles
            });
          }
        }
      }
      
      // 隐藏加载提示
      wx.hideLoading();
      
      // 显示成功消息
      wx.showToast({
        title: '保存成功',
        icon: 'success',
        duration: 1500,
        complete: () => {
          // 延迟返回，让用户有时间看到提示
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        }
      });
      
    } catch (e) {
      // 记录详细错误信息
      console.error('保存车辆名称时出错:', e);
      console.error('错误详情:', e.message, e.stack);
      
      // 隐藏加载中提示
      wx.hideLoading();
      
      // 显示友好的错误提示
      wx.showToast({
        title: '保存失败，请重试',
        icon: 'none',
        duration: 2000
      });
    }
  }
}); 