// examples.js - API使用示例
import AuthAPI from './auth.js';
import VehicleAPI from './vehicleApi.js';
import MapsAPI from './maps.js';
import OrderAPI from './orderApi.js';
import WalletAPI from './walletApi.js';
import ShopAPI from './shopApi.js';
import RepairAPI from './repairApi.js';
import ErrorHandler from '../utils/errorHandler.js';

// 登录流程示例
export class LoginExample {
  static async handleWxLogin() {
    try {
      ErrorHandler.showLoading('登录中...');
      
      // 获取微信登录code
      const code = await this.getWxCode();
      
      // 调用登录API
      const result = await AuthAPI.wxLogin(code);
      
      if (result.code === 200) {
        // 保存token
        localStorage.setItem('token', result.data.token);
        
        ErrorHandler.showSuccess('登录成功');
        
        // 跳转到首页
        wx.reLaunch({
          url: '/pages/index/index'
        });
      } else {
        ErrorHandler.showError('登录失败：' + result.message);
      }
    } catch (error) {
      ErrorHandler.handle(error, '登录');
    } finally {
      ErrorHandler.hideLoading();
    }
  }

  static async getWxCode() {
    return new Promise((resolve, reject) => {
      wx.login({
        success: (res) => resolve(res.code),
        fail: reject
      });
    });
  }
}

// 车辆列表页面示例
export class VehicleListExample {
  constructor() {
    this.currentLocation = null;
    this.vehicles = [];
  }

  async init() {
    try {
      ErrorHandler.showLoading('加载中...');
      
      // 获取当前位置
      await this.getCurrentLocation();
      
      // 获取附近车辆
      await this.loadNearbyVehicles();
      
      ErrorHandler.showSuccess('加载完成');
    } catch (error) {
      ErrorHandler.handle(error, '车辆列表初始化');
    } finally {
      ErrorHandler.hideLoading();
    }
  }

  async getCurrentLocation() {
    return new Promise((resolve, reject) => {
      wx.getLocation({
        type: 'gcj02',
        success: (res) => {
          this.currentLocation = {
            latitude: res.latitude,
            longitude: res.longitude
          };
          resolve(this.currentLocation);
        },
        fail: reject
      });
    });
  }

  async loadNearbyVehicles() {
    const result = await VehicleAPI.getNearbyVehicles(
      this.currentLocation.latitude,
      this.currentLocation.longitude,
      5000
    );

    if (result.code === 200) {
      this.vehicles = result.data.vehicles;
      this.renderVehicleList();
    }
  }

  async unlockVehicle(vehicleId) {
    try {
      ErrorHandler.showLoading('正在开锁...');
      
      const result = await VehicleAPI.unlockVehicle(
        vehicleId,
        this.currentLocation.latitude,
        this.currentLocation.longitude
      );

      if (result.code === 200) {
        ErrorHandler.showSuccess('解锁成功！');
        
        // 跳转到骑行页面
        wx.navigateTo({
          url: `/pages/riding/riding?orderId=${result.data.orderId}`
        });
      } else {
        ErrorHandler.showError('解锁失败：' + result.message);
      }
    } catch (error) {
      ErrorHandler.handle(error, '解锁车辆');
    } finally {
      ErrorHandler.hideLoading();
    }
  }

  renderVehicleList() {
    // 渲染车辆列表的UI逻辑
    console.log('渲染车辆列表:', this.vehicles);
  }
}

// 地图页面示例
export class MapExample {
  constructor() {
    this.map = null;
    this.currentLocation = null;
  }

  async init() {
    try {
      await this.getCurrentLocation();
      await this.initMap();
      await this.loadMapData();
    } catch (error) {
      ErrorHandler.handle(error, '地图初始化');
    }
  }

  async getCurrentLocation() {
    return new Promise((resolve, reject) => {
      wx.getLocation({
        type: 'gcj02',
        success: (res) => {
          this.currentLocation = {
            latitude: res.latitude,
            longitude: res.longitude
          };
          resolve(this.currentLocation);
        },
        fail: reject
      });
    });
  }

  async initMap() {
    // 初始化地图组件
    console.log('初始化地图:', this.currentLocation);
  }

  async loadMapData() {
    try {
      // 获取附近车辆
      const vehiclesResult = await VehicleAPI.getNearbyVehicles(
        this.currentLocation.latitude,
        this.currentLocation.longitude
      );

      // 获取停车场
      const parkingResult = await MapsAPI.getParkingLots(
        this.currentLocation.latitude,
        this.currentLocation.longitude
      );

      // 获取充电站
      const chargingResult = await MapsAPI.getChargingStations(
        this.currentLocation.latitude,
        this.currentLocation.longitude
      );

      this.renderMapMarkers(
        vehiclesResult.data.vehicles,
        parkingResult.data.parkingLots,
        chargingResult.data.chargingStations
      );
    } catch (error) {
      ErrorHandler.handle(error, '加载地图数据');
    }
  }

  renderMapMarkers(vehicles, parkingLots, chargingStations) {
    console.log('渲染地图标记:', {
      vehicles,
      parkingLots,
      chargingStations
    });
  }
}

// 钱包页面示例
export class WalletExample {
  async loadWalletData() {
    try {
      ErrorHandler.showLoading('加载钱包信息...');
      
      // 获取钱包余额
      const balanceResult = await WalletAPI.getBalance();
      
      // 获取交易记录
      const transactionsResult = await WalletAPI.getTransactions(1, 10);
      
      // 获取支付方式
      const paymentMethodsResult = await WalletAPI.getPaymentMethods();
      
      this.renderWalletData({
        balance: balanceResult.data,
        transactions: transactionsResult.data,
        paymentMethods: paymentMethodsResult.data
      });
      
      ErrorHandler.showSuccess('加载完成');
    } catch (error) {
      ErrorHandler.handle(error, '加载钱包数据');
    } finally {
      ErrorHandler.hideLoading();
    }
  }

  async recharge(amount, paymentMethod) {
    try {
      ErrorHandler.showLoading('充值中...');
      
      const result = await WalletAPI.recharge(amount, paymentMethod);
      
      if (result.code === 200) {
        ErrorHandler.showSuccess('充值成功');
        // 刷新钱包数据
        await this.loadWalletData();
      } else {
        ErrorHandler.showError('充值失败：' + result.message);
      }
    } catch (error) {
      ErrorHandler.handle(error, '钱包充值');
    } finally {
      ErrorHandler.hideLoading();
    }
  }

  renderWalletData(data) {
    console.log('渲染钱包数据:', data);
  }
}

// 商城页面示例
export class ShopExample {
  async loadProducts(category = '', page = 1) {
    try {
      ErrorHandler.showLoading('加载商品...');
      
      const result = await ShopAPI.getProducts({
        category,
        page,
        size: 10
      });
      
      if (result.code === 200) {
        this.renderProducts(result.data.products);
      } else {
        ErrorHandler.showError('加载商品失败：' + result.message);
      }
    } catch (error) {
      ErrorHandler.handle(error, '加载商品');
    } finally {
      ErrorHandler.hideLoading();
    }
  }

  async addToCart(productId, quantity = 1) {
    try {
      const result = await ShopAPI.addToCart(productId, quantity);
      
      if (result.code === 200) {
        ErrorHandler.showSuccess('已添加到购物车');
      } else {
        ErrorHandler.showError('添加失败：' + result.message);
      }
    } catch (error) {
      ErrorHandler.handle(error, '添加购物车');
    }
  }

  renderProducts(products) {
    console.log('渲染商品列表:', products);
  }
}

// 维修页面示例
export class RepairExample {
  async loadRepairShops(latitude, longitude) {
    try {
      ErrorHandler.showLoading('加载维修点...');
      
      const result = await RepairAPI.getRepairShops(latitude, longitude);
      
      if (result.code === 200) {
        this.renderRepairShops(result.data.shops);
      } else {
        ErrorHandler.showError('加载维修点失败：' + result.message);
      }
    } catch (error) {
      ErrorHandler.handle(error, '加载维修点');
    } finally {
      ErrorHandler.hideLoading();
    }
  }

  async createRepairOrder(orderData) {
    try {
      ErrorHandler.showLoading('创建维修订单...');
      
      const result = await RepairAPI.createRepairOrder(orderData);
      
      if (result.code === 200) {
        ErrorHandler.showSuccess('维修订单创建成功');
        
        // 跳转到订单详情页
        wx.navigateTo({
          url: `/pages/repair/order-detail?orderId=${result.data.orderId}`
        });
      } else {
        ErrorHandler.showError('创建失败：' + result.message);
      }
    } catch (error) {
      ErrorHandler.handle(error, '创建维修订单');
    } finally {
      ErrorHandler.hideLoading();
    }
  }

  renderRepairShops(shops) {
    console.log('渲染维修点列表:', shops);
  }
}

// 导出所有示例类
export default {
  LoginExample,
  VehicleListExample,
  MapExample,
  WalletExample,
  ShopExample,
  RepairExample
}; 