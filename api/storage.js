// 设置存储
export const setStorageSync = (key, data) => {
    try {
      wx.setStorageSync(key, data);
      return true;
    } catch (e) {
      console.error('存储失败:', e);
      return false;
    }
  };
  
  // 获取存储
  export const getStorageSync = (key) => {
    try {
      return wx.getStorageSync(key);
    } catch (e) {
      console.error('获取存储失败:', e);
      return null;
    }
  };
  
  // 移除存储
  export const removeStorageSync = (key) => {
    try {
      wx.removeStorageSync(key);
      return true;
    } catch (e) {
      console.error('移除存储失败:', e);
      return false;
    }
  };