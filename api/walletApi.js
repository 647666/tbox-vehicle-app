// walletApi.js - 钱包相关API
import request from './request.js';

class WalletAPI {
  // 获取钱包余额
  async getBalance() {
    return await request.get('/wallet/balance');
  }

  // 获取交易记录
  async getTransactions(page = 1, size = 20, type = '') {
    return await request.get('/wallet/transactions', {
      page,
      size,
      type
    });
  }

  // 充值
  async recharge(amount, paymentMethod) {
    return await request.post('/wallet/recharge', {
      amount,
      paymentMethod
    });
  }

  // 提现
  async withdraw(amount, bankInfo) {
    return await request.post('/wallet/withdraw', {
      amount,
      bankInfo
    });
  }

  // 获取支付方式列表
  async getPaymentMethods() {
    return await request.get('/wallet/payment-methods');
  }

  // 绑定银行卡
  async bindBankCard(bankCardInfo) {
    return await request.post('/wallet/bank-cards', bankCardInfo);
  }

  // 获取银行卡列表
  async getBankCards() {
    return await request.get('/wallet/bank-cards');
  }

  // 删除银行卡
  async deleteBankCard(cardId) {
    return await request.delete(`/wallet/bank-cards/${cardId}`);
  }

  // 设置默认支付方式
  async setDefaultPaymentMethod(methodId, type) {
    return await request.put('/wallet/default-payment', {
      methodId,
      type
    });
  }

  // 获取充值记录
  async getRechargeHistory(page = 1, size = 20) {
    return await request.get('/wallet/recharge-history', {
      page,
      size
    });
  }

  // 获取提现记录
  async getWithdrawHistory(page = 1, size = 20) {
    return await request.get('/wallet/withdraw-history', {
      page,
      size
    });
  }

  // 获取消费记录
  async getConsumptionHistory(page = 1, size = 20) {
    return await request.get('/wallet/consumption-history', {
      page,
      size
    });
  }

  // 获取钱包统计
  async getWalletStats(startDate, endDate) {
    return await request.get('/wallet/stats', {
      startDate,
      endDate
    });
  }

  // 申请发票
  async requestInvoice(invoiceData) {
    return await request.post('/wallet/invoice', invoiceData);
  }

  // 获取发票列表
  async getInvoiceList(page = 1, size = 20) {
    return await request.get('/wallet/invoices', {
      page,
      size
    });
  }

  // 获取发票详情
  async getInvoiceDetail(invoiceId) {
    return await request.get(`/wallet/invoices/${invoiceId}`);
  }

  // 设置自动充值
  async setAutoRecharge(autoRechargeData) {
    return await request.put('/wallet/auto-recharge', autoRechargeData);
  }

  // 获取自动充值设置
  async getAutoRechargeSettings() {
    return await request.get('/wallet/auto-recharge');
  }

  // 取消自动充值
  async cancelAutoRecharge() {
    return await request.delete('/wallet/auto-recharge');
  }

  // 获取优惠券列表
  async getCoupons(page = 1, size = 20, status = '') {
    return await request.get('/wallet/coupons', {
      page,
      size,
      status
    });
  }

  // 使用优惠券
  async useCoupon(couponId, orderId) {
    return await request.post('/wallet/coupons/use', {
      couponId,
      orderId
    });
  }

  // 获取积分余额
  async getPointsBalance() {
    return await request.get('/wallet/points/balance');
  }

  // 获取积分记录
  async getPointsHistory(page = 1, size = 20) {
    return await request.get('/wallet/points/history', {
      page,
      size
    });
  }

  // 积分兑换
  async exchangePoints(points, rewardId) {
    return await request.post('/wallet/points/exchange', {
      points,
      rewardId
    });
  }
}

export default new WalletAPI();