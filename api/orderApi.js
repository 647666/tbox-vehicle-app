// orderApi.js - 订单相关API
import request from './request.js';

class OrderAPI {
  // 获取骑行订单列表
  async getRideOrders(page = 1, size = 10, status = '') {
    return await request.get('/orders/rides', {
      page,
      size,
      status
    });
  }

  // 获取骑行订单详情
  async getRideOrderDetail(orderId) {
    return await request.get(`/orders/rides/${orderId}`);
  }

  // 创建骑行订单
  async createRideOrder(orderData) {
    return await request.post('/orders/rides', orderData);
  }

  // 取消骑行订单
  async cancelRideOrder(orderId, reason) {
    return await request.put(`/orders/rides/${orderId}/cancel`, {
      reason
    });
  }

  // 完成骑行订单
  async completeRideOrder(orderId, endLocation) {
    return await request.put(`/orders/rides/${orderId}/complete`, {
      endLocation
    });
  }

  // 获取订单统计
  async getOrderStats() {
    return await request.get('/orders/stats');
  }

  // 获取订单轨迹
  async getOrderTrack(orderId) {
    return await request.get(`/orders/rides/${orderId}/track`);
  }

  // 提交订单评价
  async submitOrderReview(orderId, reviewData) {
    return await request.post(`/orders/rides/${orderId}/review`, reviewData);
  }

  // 获取订单评价
  async getOrderReview(orderId) {
    return await request.get(`/orders/rides/${orderId}/review`);
  }

  // 申请订单退款
  async requestOrderRefund(orderId, refundData) {
    return await request.post(`/orders/rides/${orderId}/refund`, refundData);
  }

  // 获取退款状态
  async getRefundStatus(orderId) {
    return await request.get(`/orders/rides/${orderId}/refund-status`);
  }

  // 获取订单费用明细
  async getOrderFeeDetail(orderId) {
    return await request.get(`/orders/rides/${orderId}/fee-detail`);
  }

  // 获取订单历史
  async getOrderHistory(page = 1, size = 20) {
    return await request.get('/orders/history', {
      page,
      size
    });
  }

  // 导出订单数据
  async exportOrders(startDate, endDate, format = 'excel') {
    return await request.get('/orders/export', {
      startDate,
      endDate,
      format
    });
  }

  // 获取订单分析报告
  async getOrderAnalytics(startDate, endDate) {
    return await request.get('/orders/analytics', {
      startDate,
      endDate
    });
  }

  // 获取订单地图
  async getOrderMap(orderId) {
    return await request.get(`/orders/rides/${orderId}/map`);
  }

  // 获取订单分享信息
  async getOrderShareInfo(orderId) {
    return await request.get(`/orders/rides/${orderId}/share`);
  }

  // 分享订单
  async shareOrder(orderId, shareData) {
    return await request.post(`/orders/rides/${orderId}/share`, shareData);
  }
}

export default new OrderAPI();