// index.js - API模块统一导出
import AuthAPI from './auth.js';
import VehicleApi from './vehicleApi.js';
import MapsAPI from './maps.js';
import OrderAPI from './orderApi.js';
import WalletAPI from './walletApi.js';
import ShopAPI from './shopApi.js';
import RepairAPI from './repairApi.js';
import NFCApi from './nfcApi.js';
import request from './request.js';
import { API_CONFIG, STATUS_CODES, getToken, setToken, clearToken } from './config.js';

// 创建VehicleAPI兼容性包装器
// 保持与首页的兼容性
const VehicleAPI = {
  // 获取附近车辆
  getNearbyVehicles: VehicleApi.getNearbyVehicles.bind(VehicleApi),
  
  // 获取车辆详情
  getVehicleDetail: VehicleApi.getVehicleDetail.bind(VehicleApi),
  
  // 解锁车辆
  unlockVehicle: VehicleApi.unlockVehicle.bind(VehicleApi),
  
  // 锁定车辆
  lockVehicle: VehicleApi.lockVehicle.bind(VehicleApi),
  
  // 寻找车辆
  findVehicle: VehicleApi.findVehicleOld.bind(VehicleApi),
  
  // 更新车辆名称
  updateVehicleName: VehicleApi.updateVehicleName.bind(VehicleApi),
  
  // NFC绑定
  bindNFC: VehicleApi.bindNFC.bind(VehicleApi),
  
  // 获取车辆里程记录
  getVehicleMileage: VehicleApi.getVehicleMileage.bind(VehicleApi),
  
  // 设置自动锁车
  setAutoLock: VehicleApi.setAutoLock.bind(VehicleApi),
  
  // 电池校准
  calibrateBattery: VehicleApi.calibrateBattery.bind(VehicleApi),
  
  // 配置语音控制
  configureVoiceControl: VehicleApi.configureVoiceControl.bind(VehicleApi),
  
  // 获取车辆位置历史
  getVehicleLocationHistory: VehicleApi.getVehicleLocationHistory.bind(VehicleApi),
  
  // 获取车辆状态
  getVehicleStatus: VehicleApi.getVehicleStatus.bind(VehicleApi),
  
  // 更新车辆位置
  updateVehicleLocation: VehicleApi.updateVehicleLocation.bind(VehicleApi),
  
  // 获取车辆故障信息
  getVehicleFaults: VehicleApi.getVehicleFaults.bind(VehicleApi),
  
  // 清除车辆故障
  clearVehicleFault: VehicleApi.clearVehicleFault.bind(VehicleApi),
  
  // 获取车辆维护记录
  getVehicleMaintenance: VehicleApi.getVehicleMaintenance.bind(VehicleApi),
  
  // 添加维护记录
  addMaintenanceRecord: VehicleApi.addMaintenanceRecord.bind(VehicleApi),
  
  // 获取车辆分享列表
  getVehicleShares: VehicleApi.getVehicleShares.bind(VehicleApi),
  
  // 分享车辆
  shareVehicle: VehicleApi.shareVehicle.bind(VehicleApi),
  
  // 取消分享
  cancelShare: VehicleApi.cancelShare.bind(VehicleApi),
  
  // 获取车辆配置
  getVehicleConfig: VehicleApi.getVehicleConfig.bind(VehicleApi),
  
  // 更新车辆配置
  updateVehicleConfig: VehicleApi.updateVehicleConfig.bind(VehicleApi),
  
  // 新增的寻车功能
  findVehicleNew: VehicleApi.findVehicle.bind(VehicleApi),
  
  // 获取车辆信息
  getVehicleInfo: VehicleApi.getVehicleInfo.bind(VehicleApi),
  
  // 获取车辆位置
  getVehicleLocation: VehicleApi.getVehicleLocation.bind(VehicleApi),
  
  // 获取车辆电池信息
  getVehicleBattery: VehicleApi.getVehicleBattery.bind(VehicleApi),
  
  // 获取车辆使用记录
  getVehicleHistory: VehicleApi.getVehicleHistory.bind(VehicleApi)
};

// 统一导出所有API
export {
  // API模块
  AuthAPI,
  VehicleAPI,
  MapsAPI,
  OrderAPI,
  WalletAPI,
  ShopAPI,
  RepairAPI,
  NFCApi,
  
  // 工具类
  request,
  
  // 配置
  API_CONFIG,
  STATUS_CODES,
  getToken,
  setToken,
  clearToken
};

// 默认导出
export default {
  AuthAPI,
  VehicleAPI,
  MapsAPI,
  OrderAPI,
  WalletAPI,
  ShopAPI,
  RepairAPI,
  NFCApi,
  request,
  API_CONFIG,
  STATUS_CODES,
  getToken,
  setToken,
  clearToken
}; 