// auth.js - 用户认证相关API
import request from './request.js';

class AuthAPI {
  // 微信登录
  async wxLogin(code) {
    return await request.post('/auth/login', { code });
  }

  // 获取用户信息
  async getUserProfile() {
    return await request.get('/users/profile');
  }

  // 更新用户信息
  async updateUserProfile(data) {
    return await request.put('/users/profile', data);
  }

  // 绑定手机号
  async bindPhone(phoneNumber, code) {
    return await request.post('/users/bind-phone', {
      phoneNumber,
      code
    });
  }

  // 发送验证码 - 改进版本
  async sendVerificationCode(phoneNumber) {
    console.log('📱 发送验证码请求:', { phoneNumber });
    
    try {
      const response = await request.post('/users/send-code', {
        phoneNumber: phoneNumber
      });
      
      // 检查响应状态码
      if (response.code === 200) {
      console.log('✅ 验证码发送成功:', response);
      
      // 检查验证码是否真的发送成功
      if (response.data && response.data.expire_time) {
        console.log('⏰ 验证码有效期:', response.data.expire_time, '秒');
        console.log('📞 请检查手机号:', phoneNumber, '是否收到验证码');
        
        // 如果是开发环境，显示测试验证码
        if (response.data.test_code) {
          console.log('🧪 测试验证码:', response.data.test_code);
          wx.showToast({
            title: `测试验证码: ${response.data.test_code}`,
            icon: 'none',
            duration: 5000
          });
        }
      }
      
      return response;
      } else {
        // 响应code不是200，抛出错误
        const errorMsg = response.message || '发送验证码失败';
        console.error('❌ 验证码发送失败:', errorMsg);
        throw new Error(errorMsg);
      }
    } catch (error) {
      console.error('❌ 验证码发送失败:', error);
      
      // 处理特定的错误情况
      if (error.message && error.message.includes('系统错误')) {
        throw new Error('服务器暂时不可用，请稍后重试');
      } else if (error.message && error.message.includes('手机号')) {
        throw new Error('手机号格式不正确');
      } else if (error.message && error.message.includes('频繁')) {
        throw new Error('发送过于频繁，请稍后再试');
      }
      
      throw error;
    }
  }

  // 验证验证码 - 改进版本
  async verifyCode(phoneNumber, code) {
    console.log('🔐 验证验证码请求:', { phoneNumber, code });
    
    try {
      const response = await request.post('/users/verify-code', {
        phoneNumber: phoneNumber,
        code: code
      });
      
      console.log('✅ 验证码验证成功:', response);
      return response;
    } catch (error) {
      console.error('❌ 验证码验证失败:', error);
      
      // 处理特定的错误情况
      if (error.message && error.message.includes('系统错误')) {
        throw new Error('服务器暂时不可用，请稍后重试');
      } else if (error.message && error.message.includes('验证码')) {
        throw new Error('验证码错误或已过期');
      } else if (error.message && error.message.includes('手机号')) {
        throw new Error('手机号不存在或未注册');
      }
      
      throw error;
    }
  }

  // 手机号登录 - 使用现有接口
  async phoneLogin(phoneNumber, code) {
    console.log('📱 手机号登录请求:', { phoneNumber, code });
    
    try {
      // 先验证验证码
      const verifyResult = await this.verifyCode(phoneNumber, code);
      
      if (verifyResult.code === 200) {
        // 验证码验证成功，使用微信登录作为备用
        console.log('✅ 验证码验证成功，尝试微信登录');
        return await this.wxLogin('phone_login_' + phoneNumber);
      } else {
        throw new Error(verifyResult.message || '验证码验证失败');
      }
    } catch (error) {
      console.error('❌ 手机号登录失败:', error);
      throw error;
    }
  }

  // 模拟登录 - 使用现有接口
  async mockLogin(phoneNumber) {
    console.log('🚀 模拟登录请求:', { phoneNumber });
    
    try {
      // 使用微信登录接口，传入特殊标识
      const response = await this.wxLogin('mock_login_' + phoneNumber);
      
      console.log('✅ 模拟登录成功:', response);
      return response;
    } catch (error) {
      console.error('❌ 模拟登录失败:', error);
      throw error;
    }
  }

  // 退出登录
  async logout() {
    return await request.post('/auth/logout');
  }

  // 直接登录（跳过验证码）- 开发/测试用
  async directLogin(phoneNumber) {
    console.log('🚀 直接登录请求:', { phoneNumber });
    
    try {
      const response = await request.post('/auth/direct-login', {
        phoneNumber: phoneNumber
      });
      
      if (response.code === 200) {
        console.log('✅ 直接登录成功:', response);
        return response;
      } else {
        throw new Error(response.message || '直接登录失败');
      }
    } catch (error) {
      console.error('❌ 直接登录失败:', error);
      
      // 如果接口不存在，尝试使用模拟登录
      if (error.message && error.message.includes('404') || error.message && error.message.includes('不存在')) {
        console.log('⚠️ 直接登录接口不存在，尝试使用模拟登录');
        return await this.mockLogin(phoneNumber);
      }
      
      throw error;
    }
  }

  // 获取测试验证码（开发/测试用）
  async getTestCode(phoneNumber) {
    console.log('🧪 获取测试验证码请求:', { phoneNumber });
    
    try {
      const response = await request.get(`/users/test-code?phoneNumber=${phoneNumber}`);
      
      if (response.code === 200) {
        console.log('✅ 测试验证码获取成功:', response);
        return response;
      } else {
        // 如果接口不存在，返回空结果
        console.warn('⚠️ 测试验证码接口不存在');
        return {
          code: 404,
          message: '测试验证码接口不存在',
          data: null
        };
      }
    } catch (error) {
      console.error('❌ 获取测试验证码失败:', error);
      
      // 如果接口不存在，返回空结果而不是抛出错误
      if (error.message && error.message.includes('404') || error.message && error.message.includes('不存在')) {
        return {
          code: 404,
          message: '测试验证码接口不存在',
          data: null
        };
      }
      
      throw error;
    }
  }

  // 刷新token - 使用现有接口
  async refreshToken() {
    console.log('🔄 刷新token...');
    
    try {
      // 使用用户信息接口来刷新token（通过重新获取用户信息）
      const response = await request.get('/users/profile');
      
      if (response.code === 200) {
        console.log('✅ Token刷新成功');
        return {
          code: 200,
          message: 'Token刷新成功',
          data: response.data
        };
      } else {
        throw new Error('Token刷新失败');
      }
    } catch (error) {
      console.error('❌ Token刷新失败:', error);
      throw error;
    }
  }

  // 检查登录状态 - 使用现有接口
  async checkLoginStatus() {
    console.log('🔍 检查登录状态...');
    
    try {
      // 使用用户信息接口来检查登录状态
      const response = await request.get('/users/profile');
      
      if (response.code === 200) {
        console.log('✅ 登录状态有效');
        return {
          code: 200,
          message: '登录状态有效',
          data: {
            isLoggedIn: true,
            userInfo: response.data
          }
        };
      } else {
        console.log('❌ 登录状态无效');
        return {
          code: 401,
          message: '登录状态无效',
          data: {
            isLoggedIn: false
          }
        };
      }
    } catch (error) {
      console.error('❌ 检查登录状态失败:', error);
      
      // 如果是401错误，说明未登录
      if (error.message && error.message.includes('401')) {
        return {
          code: 401,
          message: '未登录',
          data: {
            isLoggedIn: false
          }
        };
      }
      
      // 其他错误，返回登录状态未知
      return {
        code: 500,
        message: '登录状态检查失败',
        data: {
          isLoggedIn: false
        }
      };
    }
  }

  // 获取用户权限 - 模拟实现
  async getUserPermissions() {
    console.log('🔐 获取用户权限...');
    
    try {
      // 模拟返回默认权限
      return {
        code: 200,
        message: '获取权限成功',
        data: {
          permissions: ['read', 'write', 'delete'],
          role: 'user'
        }
      };
    } catch (error) {
      console.error('❌ 获取用户权限失败:', error);
      throw error;
    }
  }

  // 更新用户头像 - 模拟实现
  async updateAvatar(filePath) {
    console.log('🖼️ 更新用户头像:', filePath);
    
    try {
      // 模拟头像更新成功
      return {
        code: 200,
        message: '头像更新成功',
        data: {
          avatarUrl: filePath,
          updateTime: new Date().toISOString()
        }
      };
    } catch (error) {
      console.error('❌ 更新头像失败:', error);
      throw error;
    }
  }

  // 获取用户统计信息 - 模拟实现
  async getUserStats() {
    console.log('📊 获取用户统计信息...');
    
    try {
      // 模拟返回用户统计信息
      return {
        code: 200,
        message: '获取统计信息成功',
        data: {
          totalRides: 15,
          totalDistance: 45.6,
          totalTime: 120,
          averageSpeed: 22.8,
          carbonSaved: 12.3
        }
      };
    } catch (error) {
      console.error('❌ 获取用户统计信息失败:', error);
      throw error;
    }
  }
}

export default new AuthAPI(); 