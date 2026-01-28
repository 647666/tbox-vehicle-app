// repairApi.js - 维修相关API
import request from './request.js';

class RepairAPI {
  // 获取维修点列表
  async getRepairShops(latitude, longitude, radius = 10000) {
    return await request.get('/repairs/shops', {
      latitude,
      longitude,
      radius
    });
  }

  // 获取维修点详情
  async getRepairShopDetail(shopId) {
    return await request.get(`/repairs/shops/${shopId}`);
  }

  // 获取维修订单列表
  async getRepairOrders(page = 1, size = 10, status = '') {
    return await request.get('/repairs/orders', {
      page,
      size,
      status
    });
  }

  // 创建维修订单
  async createRepairOrder(orderData) {
    return await request.post('/repairs/orders', orderData);
  }

  // 获取维修订单详情
  async getRepairOrderDetail(orderId) {
    return await request.get(`/repairs/orders/${orderId}`);
  }

  // 提交维修评价
  async submitRepairReview(orderId, reviewData) {
    return await request.post(`/repairs/orders/${orderId}/review`, reviewData);
  }

  // 取消维修订单
  async cancelRepairOrder(orderId, reason) {
    return await request.put(`/repairs/orders/${orderId}/cancel`, {
      reason
    });
  }

  // 确认维修完成
  async confirmRepairComplete(orderId) {
    return await request.put(`/repairs/orders/${orderId}/complete`);
  }

  // 获取维修服务类型
  async getRepairServiceTypes() {
    return await request.get('/repairs/service-types');
  }

  // 获取维修价格估算
  async getRepairPriceEstimate(vehicleId, serviceTypes) {
    return await request.post('/repairs/price-estimate', {
      vehicleId,
      serviceTypes
    });
  }

  // 预约维修时间
  async bookRepairTime(orderId, appointmentTime) {
    return await request.put(`/repairs/orders/${orderId}/appointment`, {
      appointmentTime
    });
  }

  // 获取可用预约时间
  async getAvailableAppointmentTimes(shopId, date) {
    return await request.get(`/repairs/shops/${shopId}/appointment-times`, {
      date
    });
  }

  // 上传维修照片
  async uploadRepairPhotos(orderId, photos) {
    return await request.post(`/repairs/orders/${orderId}/photos`, {
      photos
    });
  }

  // 获取维修进度
  async getRepairProgress(orderId) {
    return await request.get(`/repairs/orders/${orderId}/progress`);
  }

  // 获取维修历史
  async getRepairHistory(vehicleId, page = 1, size = 20) {
    return await request.get(`/repairs/vehicles/${vehicleId}/history`, {
      page,
      size
    });
  }

  // 获取维修统计
  async getRepairStats(startDate, endDate) {
    return await request.get('/repairs/stats', {
      startDate,
      endDate
    });
  }

  // 申请上门维修
  async requestOnsiteRepair(repairData) {
    return await request.post('/repairs/onsite', repairData);
  }

  // 获取上门维修状态
  async getOnsiteRepairStatus(orderId) {
    return await request.get(`/repairs/onsite/${orderId}/status`);
  }

  // 获取维修保险信息
  async getRepairInsurance(vehicleId) {
    return await request.get(`/repairs/vehicles/${vehicleId}/insurance`);
  }

  // 申请保险理赔
  async claimInsurance(repairOrderId, claimData) {
    return await request.post(`/repairs/orders/${repairOrderId}/insurance-claim`, claimData);
  }

  // 获取维修配件信息
  async getRepairParts(vehicleId) {
    return await request.get(`/repairs/vehicles/${vehicleId}/parts`);
  }

  // 获取配件库存
  async getPartsInventory(partIds) {
    return await request.get('/repairs/parts/inventory', {
      partIds: partIds.join(',')
    });
  }

  // 预约配件
  async reserveParts(orderId, parts) {
    return await request.post(`/repairs/orders/${orderId}/reserve-parts`, {
      parts
    });
  }
}

export default new RepairAPI();