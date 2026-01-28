import { request } from './request';

// 获取用户列表
export const getUserList = () => {
  return request('/user-management/users');
};

// 添加用户
export const addUser = (userData) => {
  return request('/user-management/users', {
    method: 'POST',
    data: userData
  });
};

// 删除用户
export const deleteUser = (userId) => {
  return request(`/user-management/users/${userId}`, {
    method: 'DELETE'
  });
};

// 更新用户权限
export const updateUserPermission = (userId, permission) => {
  return request(`/user-management/users/${userId}/permission`, {
    method: 'PUT',
    data: { permission }
  });
};