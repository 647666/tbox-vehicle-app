// vehicleLocationApi.js - 车辆位置相关API
import request from './request.js';

class VehicleLocationAPI {
  // 通过查询参数获取车辆位置
  async getVehicleLocationByQuery(vehicleId) {
    return await request.get('/vehicles/location', {
      vehicleId: vehicleId
    });
  }

  // 通过路径参数获取车辆位置
  async getVehicleLocationByPath(vehicleId) {
    return await request.get(`/vehicles/${vehicleId}/location`);
  }

  // 获取车辆位置（推荐使用查询参数方式）
  async getVehicleLocation(vehicleId) {
    try {
      // 优先使用查询参数方式
      const response = await this.getVehicleLocationByQuery(vehicleId);
      return response;
    } catch (error) {
      console.warn('查询参数方式失败，尝试路径参数方式:', error);
      // 如果查询参数方式失败，尝试路径参数方式
      return await this.getVehicleLocationByPath(vehicleId);
    }
  }

  // 批量获取车辆位置
  async getVehiclesLocation(vehicleIds) {
    const promises = vehicleIds.map(vehicleId => 
      this.getVehicleLocation(vehicleId).catch(error => {
        console.error(`获取车辆 ${vehicleId} 位置失败:`, error);
        return null;
      })
    );
    
    const results = await Promise.all(promises);
    return results.filter(result => result !== null);
  }

  // 获取附近车辆位置
  async getNearbyVehiclesLocation(latitude, longitude, radius = 5000) {
    return await request.get('/vehicles/nearby', {
      latitude,
      longitude,
      radius
    });
  }

  // 获取车辆历史位置轨迹
  async getVehicleLocationHistory(vehicleId, startTime, endTime) {
    return await request.get('/vehicles/location/history', {
      vehicleId,
      startTime,
      endTime
    });
  }

  // 更新车辆位置（如果需要）
  async updateVehicleLocation(vehicleId, latitude, longitude) {
    return await request.post('/vehicles/location', {
      vehicleId,
      latitude,
      longitude
    });
  }
}

export default new VehicleLocationAPI(); 