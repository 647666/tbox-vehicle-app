import { request } from './request';

// 共享车辆给其他用户
export const shareVehicle = (vehicleId, targetPhone) => {
  return request('/sharing/share', {
    method: 'POST',
    data: { vehicleId, targetPhone }
  });
};

// 获取共享给我的车辆
export const getSharedVehicles = () => {
  return request('/sharing/shared-to-me');
};

// 获取我共享出去的车辆
export const getMySharedVehicles = () => {
  return request('/sharing/my-shared');
};

// 取消共享
export const cancelSharing = (sharingId) => {
  return request(`/sharing/${sharingId}`, {
    method: 'DELETE'
  });
};