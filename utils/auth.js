// 全局登录状态管理工具
const app = getApp();

/**
 * 获取当前登录状态
 * @returns {Object} 登录状态对象
 */
export function getLoginStatus() {
  return app.getLoginStatus();
}

/**
 * 检查是否已登录
 * @returns {boolean} 是否已登录
 */
export function isLoggedIn() {
  const status = app.getLoginStatus();
  return status.hasLogin && status.token;
}

/**
 * 获取用户信息
 * @returns {Object|null} 用户信息对象
 */
export function getUserInfo() {
  const status = app.getLoginStatus();
  return status.userInfo;
}

/**
 * 获取用户手机号
 * @returns {string} 用户手机号
 */
export function getPhoneNumber() {
  const status = app.getLoginStatus();
  return status.phoneNumber;
}

/**
 * 获取用户token
 * @returns {string} 用户token
 */
export function getToken() {
  const status = app.getLoginStatus();
  return status.token;
}

/**
 * 设置登录状态
 * @param {Object} userInfo 用户信息
 * @param {string} phoneNumber 手机号
 * @param {string} token 登录token
 */
export function setLoginStatus(userInfo, phoneNumber, token) {
  app.setLoginStatus(userInfo, phoneNumber, token);
}

/**
 * 清除登录状态
 */
export function clearLoginStatus() {
  app.clearLoginStatus();
}

/**
 * 注册登录状态更新回调
 * @param {Function} callback 回调函数
 */
export function onLoginStatusUpdate(callback) {
  app.loginStatusUpdateCallback = callback;
}

/**
 * 页面登录状态检查 - 用于其他页面的onShow方法
 * @param {Object} page 页面对象
 */
export function checkPageLoginStatus(page) {
  const status = app.getLoginStatus();
  
  if (page.setData) {
    page.setData({
      hasLogin: status.hasLogin,
      userInfo: status.userInfo,
      phoneNumber: status.phoneNumber
    });
  }
} 