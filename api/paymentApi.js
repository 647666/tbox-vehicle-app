import { request } from './request';

// 创建支付
export const createPayment = (amount, orderType, orderId) => {
  return request('/payments/create', {
    method: 'POST',
    data: { amount, orderType, orderId }
  });
};

// 查询支付状态
export const getPaymentStatus = (paymentId) => {
  return request(`/payments/${paymentId}/status`);
};

// 获取优惠券列表
export const getCoupons = () => {
  return request('/payments/coupons');
};

// 使用优惠券
export const useCoupon = (couponId, orderId) => {
  return request('/payments/coupons/use', {
    method: 'POST',
    data: { couponId, orderId }
  });
};