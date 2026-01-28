import { request } from './request';

// 获取应用配置
export const getAppConfig = () => {
  return request('/config/app');
};

// 获取用户配置
export const getUserConfig = () => {
  return request('/config/user');
};

// 更新用户配置
export const updateUserConfig = (configData) => {
  return request('/config/user', {
    method: 'PUT',
    data: configData
  });
};

// 获取车辆配置
export const getVehicleConfig = (vehicleId) => {
  return request(`/config/vehicle/${vehicleId}`);
};

// 更新车辆配置
export const updateVehicleConfig = (vehicleId, configData) => {
  return request(`/config/vehicle/${vehicleId}`, {
    method: 'PUT',
    data: configData
  });
};