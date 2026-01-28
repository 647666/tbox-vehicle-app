// pages/vehicle_management/vehicle_management.js
const VehicleController = require('../../utils/vehicleController.js');
import vehicleApi from '../../api/vehicleApi.js';

Page({

  /**
   * 页面的初始数据
   */
  data: {
    vehicles: [
      {
        imei: '862225078009800',
        name: '武汉LC008',
        image: '/assets/icons/electric_scooter.png',
        time: '2025-04-10 16:27:07',
        isCurrent: true
      }
    ],
    showAddButton: true,
    // 新增：寻车相关状态
    isFindingVehicle: false,
    findStatus: 'idle', // idle, finding, success, error
    findMessage: '',
    vehicleController: null
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 页面加载时可以从缓存或全局数据获取车辆信息
    const userInfo = wx.getStorageSync('userInfo');
    if (!userInfo) {
      wx.showToast({
        title: '请先登录',
        icon: 'none',
        duration: 2000
      });
    }
    
    // 初始化VehicleController
    this.initVehicleController();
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
    // 断开WebSocket连接
    if (this.data.vehicleController) {
      this.data.vehicleController.disconnect();
    }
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

  // 初始化VehicleController
  initVehicleController() {
    const currentVehicle = this.data.vehicles.find(v => v.isCurrent);
    if (currentVehicle) {
      this.data.vehicleController = new VehicleController(currentVehicle.imei);
      this.data.vehicleController.connectWebSocket();
    }
  },

  // 寻车功能
  async findVehicle() {
    const currentVehicle = this.data.vehicles.find(v => v.isCurrent);
    if (!currentVehicle) {
      wx.showToast({
        title: '请先选择车辆',
        icon: 'none'
      });
      return;
    }

    // 检查是否正在寻车
    if (this.data.isFindingVehicle) {
      wx.showToast({
        title: '正在寻车中，请稍候',
        icon: 'none'
      });
      return;
    }

    try {
      console.log('🚀 开始寻车流程...');
      
      this.setData({
        isFindingVehicle: true,
        findStatus: 'finding',
        findMessage: '正在发送寻车指令...'
      });

      // 方法1: 使用VehicleController
      if (this.data.vehicleController) {
        await this.data.vehicleController.findVehicle();
      } else {
        // 方法2: 使用API
        const response = await vehicleApi.findVehicle(currentVehicle.imei);
        
        if (response.code === 200) {
          this.setData({
            findStatus: 'finding',
            findMessage: '寻车指令已发送，车辆将发出声音...'
          });
          
          wx.showToast({
            title: '寻车指令已发送',
            icon: 'success'
          });
        } else {
          throw new Error(response.message || '寻车指令发送失败');
        }
      }
      
    } catch (error) {
      console.error('❌ 寻车失败:', error);
      
      this.setData({
        isFindingVehicle: false,
        findStatus: 'error',
        findMessage: '寻车失败: ' + error.message
      });

      wx.showToast({
        title: '寻车失败: ' + error.message,
        icon: 'error'
      });
    }
  },

  // 处理寻车响应（供VehicleController调用）
  handleFindResponse(responseData) {
    console.log('🔍 处理寻车响应:', responseData);
    
    this.setData({
      isFindingVehicle: false
    });
    
    const result = responseData.result;
    
    if (result === 'success' || responseData.success === true || responseData.status === 'success') {
      console.log('✅ 寻车成功');
      
      this.setData({
        findStatus: 'success',
        findMessage: '已找到车辆！'
      });
      
      wx.showToast({
        title: '已找到车辆！',
        icon: 'success'
      });
      
      // 可以在这里添加额外的寻车成功逻辑
      // 比如显示车辆位置信息等
    } else {
      console.log('❌ 寻车失败');
      
      const errorMsg = responseData.error || responseData.message || responseData.reason || '未知错误';
      
      this.setData({
        findStatus: 'error',
        findMessage: '寻车失败: ' + errorMsg
      });
      
      wx.showToast({
        title: '寻车失败: ' + errorMsg,
        icon: 'error'
      });
    }
  },

  // 返回上一页
  goBack() {
    wx.navigateBack();
  },

  // 添加新车辆
  addVehicle() {
    wx.showActionSheet({
      itemList: ['扫码添加', '手动输入'],
      success: (res) => {
        if (res.tapIndex === 0) {
          // 扫码添加
          wx.scanCode({
            success: (scanRes) => {
              console.log('扫码结果：', scanRes);
              wx.showToast({
                title: '添加成功',
                icon: 'success'
              });
              // 实际项目中应处理扫码结果并更新车辆列表
            },
            fail: () => {
              wx.showToast({
                title: '扫码失败',
                icon: 'none'
              });
            }
          });
        } else if (res.tapIndex === 1) {
          // 手动输入
          wx.navigateTo({
            url: '/pages/add_vehicle/add_vehicle'
          });
        }
      }
    });
  },

  // 查看车辆详情
  viewVehicleDetail(e) {
    const index = e.currentTarget.dataset.index;
    const vehicle = this.data.vehicles[index];
    wx.navigateTo({
      url: `/pages/vehicle_info/vehicle_info?vehicleId=${vehicle.name}`
    });
  },

  // 显示车辆操作菜单
  showVehicleOptions(e) {
    const index = e.currentTarget.dataset.index;
    const vehicle = this.data.vehicles[index];
    
    wx.showActionSheet({
      itemList: ['设为当前车辆', '寻车', '解除绑定'],
      success: (res) => {
        if (res.tapIndex === 0) {
          // 设为当前车辆
          this.setCurrentVehicle(index);
        } else if (res.tapIndex === 1) {
          // 寻车
          this.findVehicle();
        } else if (res.tapIndex === 2) {
          // 解除绑定
          this.unbindVehicle(index);
        }
      }
    });
  },

  // 设置当前车辆
  setCurrentVehicle(index) {
    let vehicles = this.data.vehicles;
    
    // 将所有车辆设为非当前
    vehicles.forEach(vehicle => {
      vehicle.isCurrent = false;
    });
    
    // 设置选中的车辆为当前车辆
    vehicles[index].isCurrent = true;
    
    this.setData({
      vehicles: vehicles
    });
    
    // 重新初始化VehicleController
    this.initVehicleController();
    
    wx.showToast({
      title: '已设为当前车辆',
      icon: 'success'
    });
  },

  // 解除绑定
  unbindVehicle(index) {
    wx.showModal({
      title: '解除绑定',
      content: '确定要解除此车辆的绑定吗？',
      success: (res) => {
        if (res.confirm) {
          let vehicles = this.data.vehicles;
          vehicles.splice(index, 1);
          
          this.setData({
            vehicles: vehicles
          });
          
          wx.showToast({
            title: '已解除绑定',
            icon: 'success'
          });
        }
      }
    });
  }
})