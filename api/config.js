// config.js - API基础配置
import { getCurrentConfig, CURRENT_ENV } from './localConfig.js';

// 环境检测
const isDevelopment = () => {
  // 微信小程序开发环境检测
  if (typeof wx !== 'undefined') {
    // 可以通过版本号或其他方式判断是否为开发环境
    return CURRENT_ENV === 'DEVELOPMENT';
  }
  // Web环境检测
  return window.location.hostname === 'localhost' || 
         window.location.hostname === '127.0.0.1' ||
         window.location.hostname.includes('dev') ||
         window.location.hostname.includes('test');
};

// 根据环境动态配置API地址
const getApiBaseUrl = () => {
  const config = getCurrentConfig();
  return config.API_BASE_URL;
};

// 获取微信小程序接口地址
const getMiniApiBaseUrl = () => {
  const config = getCurrentConfig();
  return config.MINI_API_BASE_URL || config.API_BASE_URL;
};

// 获取车联网接口地址
const getCarApiBaseUrl = () => {
  const config = getCurrentConfig();
  return config.CAR_API_BASE_URL || config.API_BASE_URL;
};

// 根据环境动态配置WebSocket地址
const getWsBaseUrl = () => {
  const config = getCurrentConfig();
  return config.WS_BASE_URL;
};

const API_CONFIG = {
  // API基础URL - 动态配置
  BASE_URL: getApiBaseUrl(),
  
  // WebSocket基础URL - 动态配置
  WS_BASE_URL: getWsBaseUrl(),
  
  // 请求超时时间（毫秒）
  TIMEOUT: 10000,
  
  // 请求头配置
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  
  // 开发环境配置
  DEV_CONFIG: {
    // 是否启用调试模式
    DEBUG: getCurrentConfig().DEBUG,
    
    // 是否显示详细错误信息
    SHOW_DETAILED_ERRORS: getCurrentConfig().SHOW_DETAILED_ERRORS,
    
    // 是否启用请求日志
    LOG_REQUESTS: getCurrentConfig().LOG_REQUESTS,
    
    // 是否启用响应日志
    LOG_RESPONSES: getCurrentConfig().LOG_RESPONSES
  }
};

// 响应状态码
const STATUS_CODES = {
  SUCCESS: 200,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  SERVER_ERROR: 500
};

// 微信小程序环境检测
const isWechatMiniProgram = () => {
  return typeof wx !== 'undefined' && wx.request;
};

// 获取存储的token
const getToken = () => {
  if (isWechatMiniProgram()) {
    return wx.getStorageSync('token') || '';
  } else {
    return localStorage.getItem('token') || '';
  }
};

// 设置存储的token
const setToken = (token) => {
  if (isWechatMiniProgram()) {
    wx.setStorageSync('token', token);
  } else {
    localStorage.setItem('token', token);
  }
};

// 清除存储的token
const clearToken = () => {
  if (isWechatMiniProgram()) {
    wx.removeStorageSync('token');
  } else {
    localStorage.removeItem('token');
  }
};

// 获取当前环境信息
const getEnvironmentInfo = () => {
  return {
    isDevelopment: isDevelopment(),
    isWechatMiniProgram: isWechatMiniProgram(),
    currentEnv: CURRENT_ENV,
    apiBaseUrl: getApiBaseUrl(),
    wsBaseUrl: getWsBaseUrl(),
    userAgent: isWechatMiniProgram() ? 'WeChat Mini Program' : navigator.userAgent
  };
};

export { 
  API_CONFIG, 
  STATUS_CODES, 
  isWechatMiniProgram, 
  isDevelopment,
  getToken, 
  setToken, 
  clearToken,
  getApiBaseUrl,
  getMiniApiBaseUrl,
  getCarApiBaseUrl,
  getWsBaseUrl,
  getEnvironmentInfo,
  CURRENT_ENV
}; 