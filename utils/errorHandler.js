// errorHandler.js - 全局错误处理
import { STATUS_CODES, isWechatMiniProgram } from '../api/config.js';

class ErrorHandler {
  static handle(error, context = '') {
    console.error(`[${context}] 错误:`, error);

    if (error.code) {
      switch (error.code) {
        case STATUS_CODES.UNAUTHORIZED:
          // 清除token并跳转到登录页
          if (isWechatMiniProgram()) {
            wx.removeStorageSync('token');
            wx.showToast({
              title: '登录已过期，请重新登录',
              icon: 'none'
            });
            wx.reLaunch({
              url: '/pages/login/login'
            });
          } else {
            localStorage.removeItem('token');
            window.location.href = '/login';
          }
          break;
        
        case STATUS_CODES.FORBIDDEN:
          this.showError('权限不足，无法执行此操作');
          break;
        
        case STATUS_CODES.NOT_FOUND:
          this.showError('请求的资源不存在');
          break;
        
        case STATUS_CODES.SERVER_ERROR:
          this.showError('服务器错误，请稍后重试');
          break;
        
        default:
          this.showError(error.message || '操作失败，请重试');
      }
    } else {
      this.showError('网络错误，请检查网络连接');
    }
  }

  static showError(message) {
    if (isWechatMiniProgram()) {
      wx.showToast({
        title: message,
        icon: 'none',
        duration: 2000
      });
    } else {
      // Web环境可以使用alert或其他UI组件
      alert(message);
    }
  }

  static showSuccess(message) {
    if (isWechatMiniProgram()) {
      wx.showToast({
        title: message,
        icon: 'success',
        duration: 2000
      });
    } else {
      // Web环境可以使用其他UI组件
      console.log('Success:', message);
    }
  }

  static showLoading(title = '加载中...') {
    if (isWechatMiniProgram()) {
      wx.showLoading({
        title: title,
        mask: true
      });
    } else {
      // Web环境可以使用loading组件
      console.log('Loading:', title);
    }
  }

  static hideLoading() {
    if (isWechatMiniProgram()) {
      wx.hideLoading();
    } else {
      // Web环境隐藏loading组件
    }
  }

  static async wrapAsync(fn, context = '') {
    try {
      return await fn();
    } catch (error) {
      this.handle(error, context);
      throw error;
    }
  }

  // 网络状态检查
  static checkNetworkStatus() {
    if (isWechatMiniProgram()) {
      return new Promise((resolve) => {
        wx.getNetworkType({
          success: (res) => {
            if (res.networkType === 'none') {
              this.showError('网络连接不可用，请检查网络设置');
              resolve(false);
            } else {
              resolve(true);
            }
          },
          fail: () => {
            this.showError('网络状态检查失败');
            resolve(false);
          }
        });
      });
    } else {
      // Web环境检查网络状态
      return navigator.onLine;
    }
  }

  // 重试机制
  static async retry(fn, maxRetries = 3, delay = 1000) {
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await fn();
      } catch (error) {
        if (i === maxRetries - 1) {
          throw error;
        }
        
        console.log(`重试第${i + 1}次...`);
        await this.sleep(delay * (i + 1)); // 递增延迟
      }
    }
  }

  static sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // 错误上报
  static reportError(error, context = '') {
    const errorInfo = {
      message: error.message,
      stack: error.stack,
      context: context,
      timestamp: new Date().toISOString(),
      userAgent: isWechatMiniProgram() ? 'WeChat Mini Program' : navigator.userAgent
    };

    // 这里可以集成错误上报服务，如Sentry
    console.error('Error Report:', errorInfo);
    
    // 示例：发送到服务器
    // this.sendErrorToServer(errorInfo);
  }

  // 发送错误到服务器
  static async sendErrorToServer(errorInfo) {
    try {
      if (isWechatMiniProgram()) {
        wx.request({
          url: 'https://your-domain.com/api/error-report',
          method: 'POST',
          data: errorInfo,
          header: {
            'Content-Type': 'application/json'
          }
        });
      } else {
        fetch('https://your-domain.com/api/error-report', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(errorInfo)
        });
      }
    } catch (e) {
      console.error('Error reporting failed:', e);
    }
  }
}

export default ErrorHandler; 