import { request } from './request';

// 用户登录
export const login = (code) => {
  return request('/auth/login', {
    method: 'POST',
    data: { code }
  });
};

// 获取用户信息
export const getUserInfo = () => {
  return request('/users/profile');
};

// 更新用户信息
export const updateUserInfo = (data) => {
  return request('/users/profile', {
    method: 'PUT',
    data
  });
};

// 绑定手机号
export const bindPhoneNumber = (phoneNumber, code) => {
  return request('/users/bind-phone', {
    method: 'POST',
    data: { phoneNumber, code }
  });
};

// 发送验证码
export const sendVerificationCode = (phoneNumber) => {
  return request('/users/send-code', {
    method: 'POST',
    data: { phoneNumber }
  });
};