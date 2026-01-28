// request.js - 通用请求工具类
import { 
  API_CONFIG, 
  STATUS_CODES, 
  isWechatMiniProgram, 
  getToken, 
  setToken, 
  clearToken,
  isDevelopment 
} from './config.js';

class RequestUtil {
  constructor() {
    this.baseURL = API_CONFIG.BASE_URL;
    this.timeout = API_CONFIG.TIMEOUT;
    this.devConfig = API_CONFIG.DEV_CONFIG;
  }

  // 获取认证token
  getToken() {
    return getToken();
  }

  // 设置认证token
  setToken(token) {
    setToken(token);
  }

  // 清除认证token
  clearToken() {
    clearToken();
  }

  // 开发环境日志
  log(message, data = null) {
    if (this.devConfig.LOG_REQUESTS || this.devConfig.LOG_RESPONSES) {
      console.log(`[API] ${message}`, data || '');
    }
  }

  // 微信小程序请求方法
  wxRequest(url, options = {}) {
    return new Promise((resolve, reject) => {
      const token = this.getToken();
      const headers = {
        ...API_CONFIG.HEADERS,
        ...options.header
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const fullUrl = `${this.baseURL}${url}`;
      
      // 开发环境日志
      if (this.devConfig.LOG_REQUESTS) {
        this.log(`[WX] ${options.method || 'GET'} ${fullUrl}`, {
          headers,
          data: options.data
        });
      }

      wx.request({
        url: fullUrl,
        method: options.method || 'GET',
        header: headers,
        data: options.data || {},
        timeout: this.timeout,
        success: (res) => {
          // 开发环境日志
          if (this.devConfig.LOG_RESPONSES) {
            this.log(`[WX] Response ${res.statusCode}`, res.data);
          }

          if (res.statusCode === STATUS_CODES.UNAUTHORIZED) {
            // token过期，清除token
            this.clearToken();
            wx.showToast({
              title: '登录已过期，请重新登录',
              icon: 'none'
            });
            // 跳转到登录页
            wx.reLaunch({
              url: '/pages/login/login'
            });
            reject(new Error('登录已过期'));
            return;
          }

          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(res.data);
          } else {
            // 处理400错误（通常是ALLOWED_HOSTS配置问题）
            if (res.statusCode === 400 && res.data && typeof res.data === 'string' && res.data.includes('ALLOWED_HOSTS')) {
              const error = new Error('服务器配置错误：请联系管理员配置ALLOWED_HOSTS');
              error.code = res.statusCode;
              error.data = res.data;
              error.isConfigError = true;
              reject(error);
            } else {
              const error = new Error(res.data?.message || res.data || '请求失败');
              error.code = res.statusCode;
              error.data = res.data;
              reject(error);
            }
          }
        },
        fail: (err) => {
          this.log(`[WX] Request failed`, err);
          reject(err);
        }
      });
    });
  }

  // Web环境请求方法
  webRequest(url, options = {}) {
    const token = this.getToken();
    const headers = {
      ...API_CONFIG.HEADERS,
      ...options.headers
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
      method: options.method || 'GET',
      headers,
      timeout: this.timeout,
      ...options
    };

    if (options.data && config.method !== 'GET') {
      config.body = JSON.stringify(options.data);
    }

    const fullUrl = `${this.baseURL}${url}`;
    
    // 开发环境日志
    if (this.devConfig.LOG_REQUESTS) {
      this.log(`[WEB] ${config.method} ${fullUrl}`, {
        headers,
        body: config.body
      });
    }

    return fetch(fullUrl, config)
      .then(response => {
        // 开发环境日志
        if (this.devConfig.LOG_RESPONSES) {
          this.log(`[WEB] Response ${response.status}`);
        }

        if (response.status === STATUS_CODES.UNAUTHORIZED) {
          // token过期，跳转到登录页
          this.clearToken();
          window.location.href = '/login';
          throw new Error('登录已过期');
        }
        return response.json();
      })
      .then(result => {
        if (result.code === STATUS_CODES.SUCCESS) {
          return result;
        } else {
          const error = new Error(result.message || '请求失败');
          error.code = result.code;
          error.data = result;
          throw error;
        }
      })
      .catch(error => {
        this.log(`[WEB] Request failed`, error);
        throw error;
      });
  }

  // 通用请求方法
  async request(url, options = {}) {
    if (isWechatMiniProgram()) {
      return this.wxRequest(url, options);
    } else {
      return this.webRequest(url, options);
    }
  }

  // GET请求
  get(url, params = {}) {
    // 微信小程序环境不支持URLSearchParams，手动构建查询字符串
    let queryString = '';
    if (Object.keys(params).length > 0) {
      const queryParts = [];
      for (const key in params) {
        if (params.hasOwnProperty(key) && params[key] !== undefined && params[key] !== null) {
          queryParts.push(`${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`);
        }
      }
      queryString = queryParts.join('&');
    }
    const fullUrl = queryString ? `${url}?${queryString}` : url;
    return this.request(fullUrl, { method: 'GET' });
  }

  // POST请求
  post(url, data = {}) {
    return this.request(url, { method: 'POST', data });
  }

  // PUT请求
  put(url, data = {}) {
    return this.request(url, { method: 'PUT', data });
  }

  // DELETE请求
  delete(url) {
    return this.request(url, { method: 'DELETE' });
  }

  // 上传文件
  upload(url, filePath, formData = {}) {
    if (!isWechatMiniProgram()) {
      throw new Error('文件上传仅支持微信小程序环境');
    }

    return new Promise((resolve, reject) => {
      const token = this.getToken();
      const headers = {
        'Authorization': `Bearer ${token}`
      };

      const fullUrl = `${this.baseURL}${url}`;
      
      // 开发环境日志
      if (this.devConfig.LOG_REQUESTS) {
        this.log(`[WX] UPLOAD ${fullUrl}`, {
          filePath,
          formData
        });
      }

      wx.uploadFile({
        url: fullUrl,
        filePath: filePath,
        name: 'file',
        formData: formData,
        header: headers,
        success: (res) => {
          // 开发环境日志
          if (this.devConfig.LOG_RESPONSES) {
            this.log(`[WX] Upload Response`, res);
          }

          try {
            const data = JSON.parse(res.data);
            resolve(data);
          } catch (e) {
            reject(new Error('响应数据解析失败'));
          }
        },
        fail: (err) => {
          this.log(`[WX] Upload failed`, err);
          reject(err);
        }
      });
    });
  }

  // 获取当前配置信息
  getConfig() {
    return {
      baseURL: this.baseURL,
      timeout: this.timeout,
      isDevelopment: isDevelopment(),
      isWechatMiniProgram: isWechatMiniProgram()
    };
  }
}

export default new RequestUtil();