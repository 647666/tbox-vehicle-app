// localConfig.js - 本地开发配置
// 这个文件用于配置本地开发环境的API地址
// 你可以根据实际情况修改这些配置

export const LOCAL_CONFIG = {
  // 开发环境API配置
  DEVELOPMENT: {
    // 微信小程序接口地址（用于用户、订单、商城、车辆信息、VOUT状态等Django后端接口）
    MINI_API_BASE_URL: 'https://xnclwsmart.com.cn/mini/api/v1',
    
    // 车联网接口地址（用于车辆实时数据等Node.js后端接口）
    CAR_API_BASE_URL: 'https://xnclwsmart.com.cn/car',
    
    // 默认API地址（微信小程序接口，用于向后兼容）
    API_BASE_URL: 'https://xnclwsmart.com.cn/mini/api/v1',
    
    // 硬件服务器WebSocket地址（车联网接口，使用 wss 并改为 xnclwsmart）
    WS_BASE_URL: 'wss://xnclwsmart.com.cn/car/ws',
    
    // 是否启用调试模式
    DEBUG: true,
    
    // 是否显示详细错误信息
    SHOW_DETAILED_ERRORS: true,
    
    // 是否启用请求日志
    LOG_REQUESTS: true,
    
    // 是否启用响应日志
    LOG_RESPONSES: true
  },
  
  // 测试环境API配置
  TESTING: {
    API_BASE_URL: 'http://test.your-domain.com/api/v1',
    WS_BASE_URL: 'ws://test.your-domain.com/ws',
    DEBUG: true,
    SHOW_DETAILED_ERRORS: true,
    LOG_REQUESTS: true,
    LOG_RESPONSES: true
  },
  
  // 生产环境API配置
  PRODUCTION: {
    API_BASE_URL: 'https://your-domain.com/api/v1',
    WS_BASE_URL: 'wss://your-domain.com/ws',
    DEBUG: false,
    SHOW_DETAILED_ERRORS: false,
    LOG_REQUESTS: false,
    LOG_RESPONSES: false
  }
};

// 当前使用的环境配置
// 你可以在这里修改为 'DEVELOPMENT', 'TESTING', 或 'PRODUCTION'
export const CURRENT_ENV = 'DEVELOPMENT';

// 获取当前环境配置
export const getCurrentConfig = () => {
  return LOCAL_CONFIG[CURRENT_ENV];
};

// 快速修改API地址的方法
export const updateApiConfig = (newApiUrl, newWsUrl = null) => {
  LOCAL_CONFIG.DEVELOPMENT.API_BASE_URL = newApiUrl;
  if (newWsUrl) {
    LOCAL_CONFIG.DEVELOPMENT.WS_BASE_URL = newWsUrl;
  }
  console.log('API配置已更新:', {
    apiUrl: LOCAL_CONFIG.DEVELOPMENT.API_BASE_URL,
    wsUrl: LOCAL_CONFIG.DEVELOPMENT.WS_BASE_URL
  });
};

// 常用端口配置
export const COMMON_PORTS = {
  DJANGO_DEFAULT: 8000,
  DJANGO_ALTERNATIVE: 8001,
  DJANGO_DEV: 8002,
  FLASK_DEFAULT: 5000,
  NODE_DEFAULT: 3000,
  NODE_DEV: 3001
};

// 快速配置方法
export const quickConfig = {
  // Django默认配置
  django: (port = 8000) => {
    updateApiConfig(`http://127.0.0.1:${port}/api/v1`, `ws://127.0.0.1:${port}/ws`);
  },
  
  // Flask配置
  flask: (port = 5000) => {
    updateApiConfig(`http://127.0.0.1:${port}/api/v1`, `ws://127.0.0.1:${port}/ws`);
  },
  
  // Node.js配置
  node: (port = 3000) => {
    updateApiConfig(`http://127.0.0.1:${port}/api/v1`, `ws://127.0.0.1:${port}/ws`);
  },
  
  // 自定义配置
  custom: (host = '127.0.0.1', port = 8000, protocol = 'http') => {
    updateApiConfig(`${protocol}://${host}:${port}/api/v1`, `${protocol === 'https' ? 'wss' : 'ws'}://${host}:${port}/ws`);
  }
};

export default LOCAL_CONFIG; 