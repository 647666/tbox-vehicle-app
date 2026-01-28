// shopApi.js - 商城相关API
import request from './request.js';

class ShopAPI {
  // 获取商品列表
  async getProducts(options = {}) {
    const {
      category,
      keyword,
      sort = 'sales_desc',
      isHot,
      page = 1,
      size = 10
    } = options;

    return await request.get('/shop/products', {
      category,
      keyword,
      sort,
      isHot,
      page,
      size
    });
  }

  // 获取商品详情
  async getProductDetail(productId) {
    return await request.get(`/shop/products/${productId}`);
  }

  // 获取商品分类
  async getProductCategories() {
    return await request.get('/shop/categories');
  }

  // 获取商品评价
  async getProductReviews(productId, page = 1, size = 10) {
    return await request.get(`/shop/products/${productId}/reviews`, {
      page,
      size
    });
  }

  // 提交商品评价
  async submitProductReview(productId, reviewData) {
    return await request.post(`/shop/products/${productId}/reviews`, reviewData);
  }

  // 获取收货地址列表
  async getShippingAddresses() {
    return await request.get('/shop/addresses');
  }

  // 添加收货地址
  async addShippingAddress(addressData) {
    return await request.post('/shop/addresses', addressData);
  }

  // 更新收货地址
  async updateShippingAddress(addressId, addressData) {
    return await request.put(`/shop/addresses/${addressId}`, addressData);
  }

  // 删除收货地址
  async deleteShippingAddress(addressId) {
    return await request.delete(`/shop/addresses/${addressId}`);
  }

  // 设置默认地址
  async setDefaultAddress(addressId) {
    return await request.put(`/shop/addresses/${addressId}/default`);
  }

  // 获取购物车
  async getCart() {
    return await request.get('/shop/cart');
  }

  // 添加商品到购物车
  async addToCart(productId, quantity = 1) {
    return await request.post('/shop/cart', {
      productId,
      quantity
    });
  }

  // 更新购物车商品数量
  async updateCartItem(itemId, quantity) {
    return await request.put(`/shop/cart/${itemId}`, {
      quantity
    });
  }

  // 删除购物车商品
  async removeFromCart(itemId) {
    return await request.delete(`/shop/cart/${itemId}`);
  }

  // 清空购物车
  async clearCart() {
    return await request.delete('/shop/cart');
  }

  // 获取订单列表
  async getOrders(page = 1, size = 10, status = '') {
    return await request.get('/shop/orders', {
      page,
      size,
      status
    });
  }

  // 创建订单
  async createOrder(orderData) {
    return await request.post('/shop/orders', orderData);
  }

  // 获取订单详情
  async getOrderDetail(orderId) {
    return await request.get(`/shop/orders/${orderId}`);
  }

  // 取消订单
  async cancelOrder(orderId, reason) {
    return await request.put(`/shop/orders/${orderId}/cancel`, {
      reason
    });
  }

  // 确认收货
  async confirmReceipt(orderId) {
    return await request.put(`/shop/orders/${orderId}/confirm`);
  }

  // 申请退款
  async requestRefund(orderId, refundData) {
    return await request.post(`/shop/orders/${orderId}/refund`, refundData);
  }

  // 获取优惠券列表
  async getShopCoupons(page = 1, size = 20) {
    return await request.get('/shop/coupons', {
      page,
      size
    });
  }

  // 领取优惠券
  async claimCoupon(couponId) {
    return await request.post(`/shop/coupons/${couponId}/claim`);
  }

  // 获取推荐商品
  async getRecommendedProducts(limit = 10) {
    return await request.get('/shop/recommended-products', {
      limit
    });
  }

  // 搜索商品
  async searchProducts(keyword, page = 1, size = 10) {
    return await request.get('/shop/search', {
      keyword,
      page,
      size
    });
  }

  // 获取商品收藏列表
  async getFavorites(page = 1, size = 20) {
    return await request.get('/shop/favorites', {
      page,
      size
    });
  }

  // 添加商品收藏
  async addToFavorites(productId) {
    return await request.post('/shop/favorites', {
      productId
    });
  }

  // 取消商品收藏
  async removeFromFavorites(productId) {
    return await request.delete(`/shop/favorites/${productId}`);
  }

  // 获取商品浏览历史
  async getBrowsingHistory(page = 1, size = 20) {
    return await request.get('/shop/browsing-history', {
      page,
      size
    });
  }

  // 清除浏览历史
  async clearBrowsingHistory() {
    return await request.delete('/shop/browsing-history');
  }
}

export default new ShopAPI();