// vehicleApi.js - 车辆相关API
import request from './request.js';

class VehicleApi {
  constructor() {
    this.baseUrl = '/vehicles';
  }

  /**
   * 发送寻车指令
   * @param {string} vehicleId - 车辆ID
   * @returns {Promise} API响应
   */
  async findVehicle(vehicleId) {
    try {
      console.log('🚀 发送寻车指令，车辆ID:', vehicleId);
      
      const response = await request.post(`${this.baseUrl}/${vehicleId}/find`, {
        action: 'find_vehicle'
      });
      
      console.log('📥 寻车指令响应:', response);
      
      if (response.code === 200) {
        console.log('✅ 寻车指令发送成功');
      }
      
      return response;
    } catch (error) {
      console.error('❌ 寻车指令发送失败:', error);
      throw error;
    }
  }

  /**
   * 获取车辆信息
   * @param {string} vehicleId - 车辆ID
   * @returns {Promise} API响应
   */
  async getVehicleInfo(vehicleId) {
    try {
      console.log('📋 获取车辆信息，车辆ID:', vehicleId);
      
      const response = await request.get(`${this.baseUrl}/${vehicleId}/info`);
      
      console.log('📥 车辆信息响应:', response);
      
      return response;
    } catch (error) {
      console.error('❌ 获取车辆信息失败:', error);
      throw error;
    }
  }

  /**
   * 获取车辆状态
   * @param {string} vehicleId - 车辆ID
   * @returns {Promise} API响应
   */
  async getVehicleStatus(vehicleId) {
    try {
      console.log('📊 获取车辆状态，车辆ID:', vehicleId);
      
      const response = await request.get(`${this.baseUrl}/${vehicleId}/status`);
      
      console.log('📥 车辆状态响应:', response);
      
      return response;
    } catch (error) {
      console.error('❌ 获取车辆状态失败:', error);
      throw error;
    }
  }

  /**
   * 获取车辆位置
   * @param {string} vehicleId - 车辆ID
   * @returns {Promise} API响应
   */
  async getVehicleLocation(vehicleId) {
    try {
      console.log('📍 获取车辆位置，车辆ID:', vehicleId);
      
      const response = await request.get(`${this.baseUrl}/${vehicleId}/location`);
      
      console.log('📥 车辆位置响应:', response);
      
      return response;
    } catch (error) {
      console.error('❌ 获取车辆位置失败:', error);
      throw error;
    }
  }

  /**
   * 获取车辆电池信息
   * @param {string} vehicleId - 车辆ID
   * @returns {Promise} API响应
   */
  async getVehicleBattery(vehicleId) {
    try {
      console.log('🔋 获取车辆电池信息，车辆ID:', vehicleId);
      
      const response = await request.get(`${this.baseUrl}/${vehicleId}/battery`);
      
      console.log('📥 车辆电池信息响应:', response);
      
      return response;
    } catch (error) {
      console.error('❌ 获取车辆电池信息失败:', error);
      throw error;
    }
  }

  /**
   * 获取车辆使用记录
   * @param {string} vehicleId - 车辆ID
   * @param {number} page - 页码
   * @param {number} size - 每页大小
   * @returns {Promise} API响应
   */
  async getVehicleHistory(vehicleId, page = 1, size = 10) {
    try {
      console.log('📚 获取车辆使用记录，车辆ID:', vehicleId);
      
      const response = await request.get(`${this.baseUrl}/${vehicleId}/history`, {
        page: page,
        size: size
      });
      
      console.log('📥 车辆使用记录响应:', response);
      
      return response;
    } catch (error) {
      console.error('❌ 获取车辆使用记录失败:', error);
      throw error;
    }
  }

  // ========== 兼容性方法（保持与首页的兼容性）==========

  /**
   * 获取附近车辆
   * @param {number} latitude - 纬度
   * @param {number} longitude - 经度
   * @param {number} radius - 半径（米）
   * @returns {Promise} API响应
   */
  async getNearbyVehicles(latitude, longitude, radius = 5000) {
    try {
      console.log('📍 获取附近车辆');
      
      const response = await request.get('/vehicles/nearby', {
        latitude,
        longitude,
        radius
      });
      
      return response;
    } catch (error) {
      console.error('❌ 获取附近车辆失败:', error);
      throw error;
    }
  }

  /**
   * 获取车辆详情
   * @param {string} vehicleId - 车辆ID
   * @returns {Promise} API响应
   */
  async getVehicleDetail(vehicleId) {
    try {
      console.log('📋 获取车辆详情，车辆ID:', vehicleId);
      
      const response = await request.get(`/vehicles/${vehicleId}`);
      
      return response;
    } catch (error) {
      console.error('❌ 获取车辆详情失败:', error);
      throw error;
    }
  }

  /**
   * 解锁车辆
   * @param {string} vehicleId - 车辆ID
   * @param {number} latitude - 纬度
   * @param {number} longitude - 经度
   * @returns {Promise} API响应
   */
  async unlockVehicle(vehicleId, latitude, longitude) {
    try {
      console.log('🔓 解锁车辆，车辆ID:', vehicleId);
      
      const response = await request.post(`/vehicles/${vehicleId}/unlock`, {
        latitude,
        longitude
      });
      
      return response;
    } catch (error) {
      console.error('❌ 解锁车辆失败:', error);
      throw error;
    }
  }

  /**
   * 锁定车辆
   * @param {string} vehicleId - 车辆ID
   * @param {number} latitude - 纬度
   * @param {number} longitude - 经度
   * @param {string} orderId - 订单ID
   * @returns {Promise} API响应
   */
  async lockVehicle(vehicleId, latitude, longitude, orderId) {
    try {
      console.log('🔒 锁定车辆，车辆ID:', vehicleId);
      
      const response = await request.post(`/vehicles/${vehicleId}/lock`, {
        latitude,
        longitude,
        orderId
      });
      
      return response;
    } catch (error) {
      console.error('❌ 锁定车辆失败:', error);
      throw error;
    }
  }

  /**
   * 寻找车辆（鸣笛/闪灯）
   * @param {string} vehicleId - 车辆ID
   * @param {number} timeout - 超时时间（秒）
   * @returns {Promise} API响应
   */
  async findVehicleOld(vehicleId, timeout = 30) {
    try {
      console.log('🔍 寻找车辆，车辆ID:', vehicleId);
      
      const response = await request.post(`/vehicles/${vehicleId}/find`, {
        timeout
      });
      
      return response;
    } catch (error) {
      console.error('❌ 寻找车辆失败:', error);
      throw error;
    }
  }

  /**
   * 更新车辆名称
   * @param {string} vehicleId - 车辆ID
   * @param {string} name - 新名称
   * @returns {Promise} API响应
   */
  async updateVehicleName(vehicleId, name) {
    try {
      console.log('✏️ 更新车辆名称，车辆ID:', vehicleId);
      
      const response = await request.put(`/vehicles/${vehicleId}/name`, { name });
      
      return response;
    } catch (error) {
      console.error('❌ 更新车辆名称失败:', error);
      throw error;
    }
  }

  /**
   * NFC绑定
   * @param {string} vehicleId - 车辆ID
   * @param {string} nfcId - NFC卡号
   * @returns {Promise} API响应
   */
  async bindNFC(vehicleId, nfcId) {
    try {
      console.log('📱 NFC绑定，车辆ID:', vehicleId);
      
      const response = await request.post(`/vehicles/${vehicleId}/nfc`, { nfcId });
      
      return response;
    } catch (error) {
      console.error('❌ NFC绑定失败:', error);
      throw error;
    }
  }

  /**
   * 获取车辆里程记录
   * @param {string} vehicleId - 车辆ID
   * @param {number} page - 页码
   * @param {number} size - 每页大小
   * @returns {Promise} API响应
   */
  async getVehicleMileage(vehicleId, page = 1, size = 10) {
    try {
      console.log('📏 获取车辆里程记录，车辆ID:', vehicleId);
      
      const response = await request.get(`/vehicles/${vehicleId}/mileage`, {
        page,
        size
      });
      
      return response;
    } catch (error) {
      console.error('❌ 获取车辆里程记录失败:', error);
      throw error;
    }
  }

  /**
   * 设置自动锁车
   * @param {string} vehicleId - 车辆ID
   * @param {boolean} enabled - 是否启用
   * @param {number} distance - 距离阈值
   * @returns {Promise} API响应
   */
  async setAutoLock(vehicleId, enabled, distance) {
    try {
      console.log('🔧 设置自动锁车，车辆ID:', vehicleId);
      
      const response = await request.put(`/vehicles/${vehicleId}/auto-lock`, {
        enabled,
        distance
      });
      
      return response;
    } catch (error) {
      console.error('❌ 设置自动锁车失败:', error);
      throw error;
    }
  }

  /**
   * 电池校准
   * @param {string} vehicleId - 车辆ID
   * @param {number} battery - 电池电量
   * @returns {Promise} API响应
   */
  async calibrateBattery(vehicleId, battery) {
    try {
      console.log('🔋 电池校准，车辆ID:', vehicleId);
      
      const response = await request.put(`/vehicles/${vehicleId}/battery-calibration`, {
        battery
      });
      
      return response;
    } catch (error) {
      console.error('❌ 电池校准失败:', error);
      throw error;
    }
  }

  /**
   * 配置语音控制
   * @param {string} vehicleId - 车辆ID
   * @param {boolean} enabled - 是否启用
   * @param {Array} commands - 命令列表
   * @returns {Promise} API响应
   */
  async configureVoiceControl(vehicleId, enabled, commands = []) {
    try {
      console.log('🎤 配置语音控制，车辆ID:', vehicleId);
      
      const response = await request.put(`/vehicles/${vehicleId}/voice-control`, {
        enabled,
        commands
      });
      
      return response;
    } catch (error) {
      console.error('❌ 配置语音控制失败:', error);
      throw error;
    }
  }

  /**
   * 获取车辆位置历史
   * @param {string} vehicleId - 车辆ID
   * @param {string} startTime - 开始时间
   * @param {string} endTime - 结束时间
   * @returns {Promise} API响应
   */
  async getVehicleLocationHistory(vehicleId, startTime, endTime) {
    try {
      console.log('📍 获取车辆位置历史，车辆ID:', vehicleId);
      
      const response = await request.get(`/vehicles/${vehicleId}/location-history`, {
        startTime,
        endTime
      });
      
      return response;
    } catch (error) {
      console.error('❌ 获取车辆位置历史失败:', error);
      throw error;
    }
  }

  /**
   * 更新车辆位置
   * @param {string} vehicleId - 车辆ID
   * @param {number} latitude - 纬度
   * @param {number} longitude - 经度
   * @param {string} locationName - 位置名称
   * @returns {Promise} API响应
   */
  async updateVehicleLocation(vehicleId, latitude, longitude, locationName) {
    try {
      console.log('📍 更新车辆位置，车辆ID:', vehicleId);
      
      const response = await request.put(`/vehicles/${vehicleId}/location`, {
        latitude,
        longitude,
        locationName
      });
      
      return response;
    } catch (error) {
      console.error('❌ 更新车辆位置失败:', error);
      throw error;
    }
  }

  /**
   * 获取车辆故障信息
   * @param {string} vehicleId - 车辆ID
   * @returns {Promise} API响应
   */
  async getVehicleFaults(vehicleId) {
    try {
      console.log('⚠️ 获取车辆故障信息，车辆ID:', vehicleId);
      
      const response = await request.get(`/vehicles/${vehicleId}/faults`);
      
      return response;
    } catch (error) {
      console.error('❌ 获取车辆故障信息失败:', error);
      throw error;
    }
  }

  /**
   * 清除车辆故障
   * @param {string} vehicleId - 车辆ID
   * @param {string} faultId - 故障ID
   * @returns {Promise} API响应
   */
  async clearVehicleFault(vehicleId, faultId) {
    try {
      console.log('🧹 清除车辆故障，车辆ID:', vehicleId);
      
      const response = await request.delete(`/vehicles/${vehicleId}/faults/${faultId}`);
      
      return response;
    } catch (error) {
      console.error('❌ 清除车辆故障失败:', error);
      throw error;
    }
  }

  /**
   * 获取车辆维护记录
   * @param {string} vehicleId - 车辆ID
   * @returns {Promise} API响应
   */
  async getVehicleMaintenance(vehicleId) {
    try {
      console.log('🔧 获取车辆维护记录，车辆ID:', vehicleId);
      
      const response = await request.get(`/vehicles/${vehicleId}/maintenance`);
      
      return response;
    } catch (error) {
      console.error('❌ 获取车辆维护记录失败:', error);
      throw error;
    }
  }

  /**
   * 添加维护记录
   * @param {string} vehicleId - 车辆ID
   * @param {Object} maintenanceData - 维护数据
   * @returns {Promise} API响应
   */
  async addMaintenanceRecord(vehicleId, maintenanceData) {
    try {
      console.log('➕ 添加维护记录，车辆ID:', vehicleId);
      
      const response = await request.post(`/vehicles/${vehicleId}/maintenance`, maintenanceData);
      
      return response;
    } catch (error) {
      console.error('❌ 添加维护记录失败:', error);
      throw error;
    }
  }

  /**
   * 获取车辆分享列表
   * @param {string} vehicleId - 车辆ID
   * @returns {Promise} API响应
   */
  async getVehicleShares(vehicleId) {
    try {
      console.log('📤 获取车辆分享列表，车辆ID:', vehicleId);
      
      const response = await request.get(`/vehicles/${vehicleId}/shares`);
      
      return response;
    } catch (error) {
      console.error('❌ 获取车辆分享列表失败:', error);
      throw error;
    }
  }

  /**
   * 分享车辆
   * @param {string} vehicleId - 车辆ID
   * @param {Object} shareData - 分享数据
   * @returns {Promise} API响应
   */
  async shareVehicle(vehicleId, shareData) {
    try {
      console.log('📤 分享车辆，车辆ID:', vehicleId);
      
      const response = await request.post(`/vehicles/${vehicleId}/share`, shareData);
      
      return response;
    } catch (error) {
      console.error('❌ 分享车辆失败:', error);
      throw error;
    }
  }

  /**
   * 取消分享
   * @param {string} vehicleId - 车辆ID
   * @param {string} shareId - 分享ID
   * @returns {Promise} API响应
   */
  async cancelShare(vehicleId, shareId) {
    try {
      console.log('❌ 取消分享，车辆ID:', vehicleId);
      
      const response = await request.delete(`/vehicles/${vehicleId}/shares/${shareId}`);
      
      return response;
    } catch (error) {
      console.error('❌ 取消分享失败:', error);
      throw error;
    }
  }

  /**
   * 获取车辆配置
   * @param {string} vehicleId - 车辆ID
   * @returns {Promise} API响应
   */
  async getVehicleConfig(vehicleId) {
    try {
      console.log('⚙️ 获取车辆配置，车辆ID:', vehicleId);
      
      const response = await request.get(`/vehicles/${vehicleId}/config`);
      
      return response;
    } catch (error) {
      console.error('❌ 获取车辆配置失败:', error);
      throw error;
    }
  }

  /**
   * 更新车辆配置
   * @param {string} vehicleId - 车辆ID
   * @param {Object} configData - 配置数据
   * @returns {Promise} API响应
   */
  async updateVehicleConfig(vehicleId, configData) {
    try {
      console.log('⚙️ 更新车辆配置，车辆ID:', vehicleId);
      
      const response = await request.put(`/vehicles/${vehicleId}/config`, configData);
      
      return response;
    } catch (error) {
      console.error('❌ 更新车辆配置失败:', error);
      throw error;
    }
  }
}

export default new VehicleApi();