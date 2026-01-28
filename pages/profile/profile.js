const app = getApp();
import AuthAPI from '../../api/auth.js';
import VehicleBindingAPI from '../../api/vehicleBindingApi.js';

Page({
  data: {
    userInfo: null,
    phoneNumber: '',
    maskedPhoneNumber: '', // 格式化后的手机号（中间四位显示为星号）
    vehicleImei: '862225078009800',
    vehicleName: '武汉LC008',
    vehicleId: '862225078009800',
    serviceExpiry: '2026-03-21',
    hasLogin: false,
    inputName: '',
    inputPhone: '',
    inputCode: '',
    agreeTerms: false,
    showLoginModal: false,
    showCodeModal: false,
    hasBindVehicle: false,
    showUserInfoPage: false,
    isLoading: false,
    codeCountdown: 0, // 新增：验证码倒计时
    canSendCode: true // 新增：是否可以发送验证码
  },

  onLoad: function() {
    // 页面加载时检查登录状态
    this.checkLoginStatus();
    
    // 初始化车辆数据
    this.initVehicleData();
    
    // 注册登录状态更新回调
    const app = getApp();
    app.loginStatusUpdateCallback = () => {
      this.updateLoginStatusFromGlobal();
    };
  },

  onShow: function() {
    // 页面显示时从全局状态更新登录状态
    this.updateLoginStatusFromGlobal();
    
    // 重新加载车辆数据以确保显示最新名称
    this.initVehicleData();
    
    // 调试：打印当前数据状态
    console.log('页面显示时的数据状态:', {
      hasLogin: this.data.hasLogin,
      userInfo: this.data.userInfo,
      phoneNumber: this.data.phoneNumber
    });
  },

  // 从全局状态更新登录状态
  updateLoginStatusFromGlobal: function() {
    const app = getApp();
    const loginStatus = app.getLoginStatus();
    
    this.setData({
      hasLogin: loginStatus.hasLogin,
      userInfo: loginStatus.userInfo,
      phoneNumber: loginStatus.phoneNumber,
      maskedPhoneNumber: this.maskPhoneNumber(loginStatus.phoneNumber || ''),
      showUserInfoPage: false,
      showLoginModal: false,
      showCodeModal: false
    });
    
    console.log('从全局状态更新登录状态:', loginStatus);
  },

  // 检查登录状态
  checkLoginStatus: function() {
    // 从全局状态获取登录信息
    const app = getApp();
    const loginStatus = app.getLoginStatus();
    
    if (loginStatus.hasLogin && loginStatus.token) {
      // 有登录状态，直接使用全局数据
      this.updateLoginStatusFromGlobal();
      // 验证登录状态
      this.verifyLoginStatus();
    } else {
      // 没有登录状态，设置为未登录状态
      this.setData({
        hasLogin: false,
        userInfo: null,
        phoneNumber: '',
        maskedPhoneNumber: '',
        hasBindVehicle: false,
        showUserInfoPage: false,
        showLoginModal: false,
        showCodeModal: false
      });
    }
  },

  // 验证登录状态
  async verifyLoginStatus() {
    try {
      const result = await AuthAPI.checkLoginStatus();
      
      if (result.code === 200) {
        // 登录状态有效，获取用户信息
        await this.loadUserProfile();
      } else {
        // 登录状态无效，清除本地数据
        console.log('服务器验证登录状态失败，清除本地数据');
        this.clearLoginData();
      }
    } catch (error) {
      console.error('验证登录状态失败:', error);
      // 网络错误时，保持本地登录状态，不强制清除
      console.log('网络错误，保持本地登录状态');
    }
  },

  // 加载用户信息
  async loadUserProfile() {
    try {
      const result = await AuthAPI.getUserProfile();
      
      if (result.code === 200) {
        const userData = result.data;
        console.log('获取到的用户数据:', userData);
        
        // 确保用户信息格式正确，如果服务器数据为空则使用全局数据
        const app = getApp();
        const globalLoginStatus = app.getLoginStatus();
        
        const userInfo = {
          nickName: userData.nickname || userData.name || userData.nickName || globalLoginStatus.userInfo?.nickName || '',
          avatarUrl: userData.avatar || userData.avatarUrl || globalLoginStatus.userInfo?.avatarUrl || '',
          id: userData.id || globalLoginStatus.userInfo?.id || ''
        };
        
        const phoneNumber = userData.phone || userData.phoneNumber || globalLoginStatus.phoneNumber || '';
        
        // 只有当服务器返回的数据不为空时才更新
        if (userInfo.nickName && phoneNumber) {
          // 使用全局状态管理更新
          app.setLoginStatus(userInfo, phoneNumber, globalLoginStatus.token);
          
          this.setData({
            hasLogin: true,
            userInfo: userInfo,
            phoneNumber: phoneNumber,
            maskedPhoneNumber: this.maskPhoneNumber(phoneNumber || ''),
            hasBindVehicle: userData.hasVehicle || false
          });
          
          console.log('从服务器更新用户数据:', {
            userInfo: userInfo,
            phoneNumber: phoneNumber
          });
        } else {
          console.log('服务器数据不完整，保持全局数据');
        }
        
        // 如果有绑定车辆，加载车辆信息
        if (userData.hasVehicle) {
          this.loadVehicleInfo();
        }
      } else {
        console.log('获取用户信息失败，保持全局数据');
      }
    } catch (error) {
      console.error('加载用户信息失败:', error);
      // 不要清除登录数据，保持全局状态
    }
  },



  // 清除登录数据
  clearLoginData() {
    // 使用全局状态管理清除登录状态
    const app = getApp();
    app.clearLoginStatus();
    
    this.setData({
      hasLogin: false,
      userInfo: null,
      phoneNumber: '',
      maskedPhoneNumber: '',
      hasBindVehicle: false,
      showUserInfoPage: false,
      showLoginModal: false,
      showCodeModal: false
    });
  },

  // 点击登录按钮，显示登录弹窗
  showLoginModal: function() {
    this.setData({
      showLoginModal: true
    });
  },

  // 关闭登录弹窗
  closeLoginModal: function() {
    this.setData({
      showLoginModal: false,
      inputName: '',
      inputPhone: '',
      agreeTerms: false
    });
  },

  // 关闭验证码弹窗
  closeCodeModal: function() {
    this.setData({
      showCodeModal: false,
      inputCode: ''
    });
  },

  // 重新发送验证码
  async resendCode() {
    if (!this.data.inputPhone) {
      wx.showToast({
        title: '请先输入手机号',
        icon: 'none'
      });
      return;
    }

    this.setData({ isLoading: true });

    try {
      await this.sendLoginCode();
      wx.showToast({
        title: '验证码已重新发送',
        icon: 'success'
      });
    } catch (error) {
      console.error('重新发送验证码失败:', error);
      wx.showToast({
        title: error.message || '发送失败',
        icon: 'none'
      });
    } finally {
      this.setData({ isLoading: false });
    }
  },

  // 输入姓名
  inputNameChange: function(e) {
    this.setData({
      inputName: e.detail.value
    });
  },

  // 输入手机号
  inputPhoneChange: function(e) {
    this.setData({
      inputPhone: e.detail.value
    });
  },

  // 提交登录表单
  async submitLogin() {
    // 验证姓名
    if (!this.data.inputName.trim()) {
      wx.showToast({
        title: '请输入姓名',
        icon: 'none'
      });
      return;
    }

    // 验证手机号
    const phoneReg = /^1[3-9]\d{9}$/;
    if (!phoneReg.test(this.data.inputPhone)) {
      wx.showToast({
        title: '请输入正确的手机号',
        icon: 'none'
      });
      return;
    }

    // 同意协议检查
    if (!this.data.agreeTerms) {
      wx.showToast({
        title: '请阅读并同意相关协议',
        icon: 'none'
      });
      return;
    }

    this.setData({ isLoading: true });

    try {
      // 先发送验证码
      await this.sendLoginCode();
      
      // 显示验证码输入弹窗
      this.setData({
        showLoginModal: false,
        showCodeModal: true
      });
      
    } catch (error) {
      console.error('发送验证码失败:', error);
      wx.showToast({
        title: error.message || '发送验证码失败',
        icon: 'none'
      });
    } finally {
      this.setData({ isLoading: false });
    }
  },

  // 发送登录验证码
  async sendLoginCode() {
    try {
      console.log('📱 开始发送登录验证码...');
      
      // 验证手机号格式
      if (!this.validatePhoneNumber(this.data.inputPhone)) {
        throw new Error('请输入正确的手机号');
      }
      
      const result = await AuthAPI.sendVerificationCode(this.data.inputPhone);
      
      if (result.code === 200) {
        wx.showToast({
          title: '验证码已发送',
          icon: 'success'
        });
        
        // 开始倒计时
        this.startCodeCountdown();
        
        // 尝试获取测试验证码（开发环境）
        this.tryGetTestCode();
      } else {
        throw new Error(result.message || '发送验证码失败');
      }
    } catch (error) {
      console.error('发送验证码失败:', error);
      wx.showToast({
        title: error.message || '发送验证码失败',
        icon: 'none',
        duration: 3000
      });
    }
  },

  // 尝试获取测试验证码
  async tryGetTestCode() {
    try {
      console.log('🧪 尝试获取测试验证码...');
      const testResult = await AuthAPI.getTestCode(this.data.inputPhone);
      
      if (testResult.code === 200 && testResult.data && testResult.data.test_code) {
        console.log('🧪 测试验证码:', testResult.data.test_code);
        
        // 显示测试验证码
        wx.showModal({
          title: '测试验证码',
          content: `您的测试验证码是: ${testResult.data.test_code}\n\n请使用此验证码进行登录测试`,
          showCancel: false,
          confirmText: '知道了'
        });
        
        // 自动填入测试验证码
        this.setData({
          inputCode: testResult.data.test_code
        });
      }
    } catch (error) {
      console.log('获取测试验证码失败，这是正常的:', error);
    }
  },

  // 直接登录（跳过验证码）
  async directLogin() {
    try {
      console.log('🚀 尝试直接登录...');
      
      if (!this.validatePhoneNumber(this.data.inputPhone)) {
        throw new Error('请输入正确的手机号');
      }
      
      const loginResult = await AuthAPI.directLogin(this.data.inputPhone);
      
      if (loginResult.code === 200) {
        console.log('✅ 直接登录成功');
        
        // 保存token
        wx.setStorageSync('token', loginResult.data.token);
        
        // 更新用户信息
        const userInfo = {
          nickName: this.data.inputName || '用户' + this.data.inputPhone.slice(-4),
          id: loginResult.data.userId || '',
          avatarUrl: ''
        };
        
        // 使用全局状态管理
        const app = getApp();
        app.setLoginStatus(userInfo, this.data.inputPhone, loginResult.data.token);
        
        this.setData({
          hasLogin: true,
          userInfo: userInfo,
          phoneNumber: this.data.inputPhone,
          maskedPhoneNumber: this.maskPhoneNumber(this.data.inputPhone || ''),
          showCodeModal: false,
          showLoginModal: false,
          inputName: '',
          inputPhone: '',
          inputCode: '',
          agreeTerms: false,
          isLoading: false
        });
        
        wx.showToast({
          title: '登录成功',
          icon: 'success'
        });
        
        // 延迟重新加载用户信息
        setTimeout(async () => {
          try {
            await this.loadUserProfile();
          } catch (error) {
            console.error('重新加载用户信息失败:', error);
          }
        }, 1000);
      } else {
        throw new Error(loginResult.message || '直接登录失败');
      }
    } catch (error) {
      console.error('直接登录失败:', error);
      wx.showToast({
        title: error.message || '直接登录失败',
        icon: 'none',
        duration: 3000
      });
    }
  },

  // 验证手机号格式
  validatePhoneNumber(phone) {
    const phoneRegex = /^1[3-9]\d{9}$/;
    return phoneRegex.test(phone);
  },

  // 格式化手机号：中间四位显示为星号
  maskPhoneNumber(phone) {
    if (!phone || typeof phone !== 'string') {
      return '';
    }
    // 移除所有非数字字符
    const digits = phone.replace(/\D/g, '');
    // 如果是11位手机号，格式化为：前3位 + 4个星号 + 后4位
    if (digits.length === 11) {
      return digits.substring(0, 3) + '****' + digits.substring(7);
    }
    // 如果不是11位，返回原值
    return phone;
  },

  // 开始验证码倒计时
  startCodeCountdown() {
    let countdown = 60;
    this.setData({
      codeCountdown: countdown,
      canSendCode: false
    });
    
    const timer = setInterval(() => {
      countdown--;
      this.setData({
        codeCountdown: countdown
      });
      
      if (countdown <= 0) {
        clearInterval(timer);
        this.setData({
          codeCountdown: 0,
          canSendCode: true
        });
      }
    }, 1000);
  },

  // 验证码输入
  inputCodeChange(e) {
    this.setData({
      inputCode: e.detail.value
    });
  },

  // 提交验证码 - 改进版本
  async submitCode() {
    if (!this.data.inputCode || this.data.inputCode.length !== 6) {
      wx.showToast({
        title: '请输入6位验证码',
        icon: 'none'
      });
      return;
    }

    this.setData({ isLoading: true });

    try {
      console.log('🔐 开始验证验证码...');
      
      // 验证验证码
      const verifyResult = await AuthAPI.verifyCode(this.data.inputPhone, this.data.inputCode);
      
      if (verifyResult.code === 200) {
        console.log('✅ 验证码验证成功，开始登录流程');
        
        // 尝试手机号登录
        try {
          await this.performPhoneLogin();
        } catch (phoneLoginError) {
          console.log('手机号登录失败，尝试微信登录:', phoneLoginError);
          // 如果手机号登录失败，尝试微信登录
          await this.performWxLogin();
        }
      } else {
        throw new Error(verifyResult.message || '验证码错误');
      }
    } catch (error) {
      console.error('验证码验证失败:', error);
      
      // 显示具体的错误信息
      let errorMessage = '验证码验证失败';
      if (error.message.includes('系统错误')) {
        errorMessage = '服务器暂时不可用，请稍后重试';
      } else if (error.message.includes('验证码')) {
        errorMessage = '验证码错误或已过期';
      } else if (error.message.includes('手机号')) {
        errorMessage = '手机号不存在或未注册';
      } else {
        errorMessage = error.message;
      }
      
      wx.showToast({
        title: errorMessage,
        icon: 'none',
        duration: 3000
      });
    } finally {
      this.setData({ isLoading: false });
    }
  },

  // 手机号登录
  async performPhoneLogin() {
    try {
      console.log('📱 尝试手机号登录...');
      
      const loginResult = await AuthAPI.phoneLogin(this.data.inputPhone, this.data.inputCode);
      
      if (loginResult.code === 200) {
        console.log('✅ 手机号登录成功');
        
        // 保存token
        wx.setStorageSync('token', loginResult.data.token);
        
        // 更新用户信息
        const userInfo = {
          nickName: this.data.inputName || '用户' + this.data.inputPhone.slice(-4),
          id: loginResult.data.userId || '',
          avatarUrl: ''
        };
        
        // 使用全局状态管理
        const app = getApp();
        app.setLoginStatus(userInfo, this.data.inputPhone, loginResult.data.token);
        
        this.setData({
          hasLogin: true,
          userInfo: userInfo,
          phoneNumber: this.data.inputPhone,
          maskedPhoneNumber: this.maskPhoneNumber(this.data.inputPhone || ''),
          showCodeModal: false,
          showLoginModal: false,
          inputName: '',
          inputPhone: '',
          inputCode: '',
          agreeTerms: false,
          isLoading: false
        });
        
        wx.showToast({
          title: '登录成功',
          icon: 'success'
        });
        
        // 延迟重新加载用户信息
        setTimeout(async () => {
          try {
            await this.loadUserProfile();
          } catch (error) {
            console.error('重新加载用户信息失败:', error);
          }
        }, 1000);
      } else {
        throw new Error(loginResult.message || '手机号登录失败');
      }
    } catch (error) {
      console.error('手机号登录失败:', error);
      throw error; // 让上层处理
    }
  },

  // 微信登录
  async performWxLogin() {
    try {
      console.log('🔄 尝试微信登录...');
      
      const loginResult = await this.wxLogin();
      
      if (loginResult.code === 200) {
        console.log('✅ 微信登录成功');
        
        // 保存token
        wx.setStorageSync('token', loginResult.data.token);
        
        // 更新用户信息
        const userData = {
          nickname: this.data.inputName,
          phone: this.data.inputPhone
        };
        
        // 更新用户信息到服务器
        try {
          await AuthAPI.updateUserProfile(userData);
        } catch (error) {
          console.error('更新用户信息到服务器失败:', error);
        }
        
        // 更新页面状态
        const userInfo = {
          nickName: this.data.inputName,
          id: loginResult.data.userId || '',
          avatarUrl: ''
        };
        
        // 使用全局状态管理
        const app = getApp();
        app.setLoginStatus(userInfo, this.data.inputPhone, loginResult.data.token);
        
        this.setData({
          hasLogin: true,
          userInfo: userInfo,
          phoneNumber: this.data.inputPhone,
          maskedPhoneNumber: this.maskPhoneNumber(this.data.inputPhone || ''),
          showCodeModal: false,
          showLoginModal: false,
          inputName: '',
          inputPhone: '',
          inputCode: '',
          agreeTerms: false,
          isLoading: false
        });
        
        wx.showToast({
          title: '登录成功',
          icon: 'success'
        });
        
        // 延迟重新加载用户信息
        setTimeout(async () => {
          try {
            await this.loadUserProfile();
          } catch (error) {
            console.error('重新加载用户信息失败:', error);
          }
        }, 1000);
      } else {
        throw new Error(loginResult.message || '微信登录失败');
      }
    } catch (error) {
      console.error('微信登录失败:', error);
      throw error;
    }
  },

  // 微信登录
  async wxLogin() {
    return new Promise((resolve, reject) => {
      wx.login({
        success: async (res) => {
          if (res.code) {
            try {
              const result = await AuthAPI.wxLogin(res.code);
              resolve(result);
            } catch (error) {
              reject(error);
            }
          } else {
            reject(new Error('获取微信登录码失败'));
          }
        },
        fail: (error) => {
          reject(new Error('微信登录失败'));
        }
      });
    });
  },

  // 协议复选框变更
  checkboxChange: function() {
    this.setData({
      agreeTerms: !this.data.agreeTerms
    });
  },

  // 点击协议链接
  navigateToTerms: function(e) {
    const type = e.currentTarget.dataset.type;
    let url = '';
    
    if (type === 'user') {
      url = '/pages/terms/user_agreement';
    } else if (type === 'privacy') {
      url = '/pages/terms/privacy_policy';
    } else if (type === 'nfc') {
      url = '/pages/terms/nfc_agreement';
    }
    
    wx.navigateTo({
      url: url
    });
  },

  // 获取用户信息
  getUserInfo: function() {
    const app = getApp();
    if (app && app.globalData && app.globalData.hasLogin && app.globalData.userInfo) {
      this.setData({
        userInfo: app.globalData.userInfo
      });
    }
  },

  // 导航到车辆管理页面
  navigateToVehicleManagement: function() {
    // 先检查是否已登录
    if (!this.data.hasLogin) {
      wx.showModal({
        title: '提示',
        content: '请先登录',
        showCancel: false
      });
      return;
    }
    
    // 再检查是否已绑定车辆
    if (!this.data.hasBindVehicle) {
      wx.showModal({
        title: '提示',
        content: '请先绑定车辆',
        confirmText: '去绑定',
        cancelText: '取消',
        success: (res) => {
          if (res.confirm) {
            // 用户点击"去绑定"，调用绑定车辆方法
            this.bindVehicle();
          }
        }
      });
      return;
    }
    
    // 已登录且已绑定车辆，跳转到车辆管理页面
    wx.navigateTo({
      url: '/pages/vehicle_management/vehicle_management'
    });
  },

  // 联系客服
  contactCustomerService: function() {
    wx.makePhoneCall({
      phoneNumber: '400-123-4567'
    });
  },

  // 关注公众号
  followOfficialAccount: function() {
    wx.showToast({
      title: '请搜索"立马智行"关注公众号',
      icon: 'none',
      duration: 2000
    });
  },

  // 导航到帮助中心页面
  navigateToHelp: function() {
    wx.navigateTo({
      url: '/pages/faq/faq'
    });
  },

  // 导航到电子三包卡页面
  navigateToECard: function() {
    wx.showToast({
      title: '电子三包卡功能开发中',
      icon: 'none',
      duration: 2000
    });
  },

  // 更新系统
  updateSystem: function() {
    wx.showLoading({
      title: '检查更新中...',
    });
    
    setTimeout(() => {
      wx.hideLoading();
      wx.showModal({
        title: '系统更新',
        content: '当前已是最新版本',
        showCancel: false
      });
    }, 1000);
  },

  // 导航到购物订单页面
  navigateToShopOrders: function() {
    wx.showToast({
      title: '购物订单功能开发中',
      icon: 'none',
      duration: 2000
    });
  },

  // 导航到维修订单页面
  navigateToRepairOrders: function() {
    wx.navigateTo({
      url: '/pages/order_list/order_list'
    });
  },

  // 导航到智能服务页面
  navigateToSmartService: function(e) {
    // 阻止事件冒泡
    if (e) {
      e.stopPropagation();
    }
    
    wx.navigateTo({
      url: '/pages/service_purchase/service_purchase'
    });
  },

  // 添加车辆
  addVehicle: function() {
    wx.showActionSheet({
      itemList: ['扫码添加', '手动输入'],
      success: function(res) {
        if (res.tapIndex === 0) {
          // 扫码添加
          wx.scanCode({
            success: (scanRes) => {
              console.log('扫码结果：', scanRes);
              wx.showToast({
                title: '添加成功',
                icon: 'success'
              });
            },
            fail: () => {
              wx.showToast({
                title: '扫码失败',
                icon: 'none'
              });
            }
          });
        } else if (res.tapIndex === 1) {
          // 手动输入
          wx.navigateTo({
            url: '/pages/add_vehicle/add_vehicle'
          });
        }
      }
    });
  },

  // 导航到车辆详情页面
  navigateToVehicleDetail: function() {
    wx.navigateTo({
      url: '/pages/vehicle_info/vehicle_info?vehicleId=' + this.data.vehicleName
    });
  },

  // 导航到设置页面
  navigateToSettings: function() {
    wx.navigateTo({
      url: '/pages/settings/settings'
    });
  },

  // 导航到钱包页面
  navigateToWallet: function() {
    this.checkLogin(() => {
      wx.navigateTo({
        url: '/pages/wallet/wallet'
      });
    });
  },

  // 导航到余额页面
  navigateToBalance: function() {
    this.checkLogin(() => {
      wx.navigateTo({
        url: '/pages/balance/balance'
      });
    });
  },

  // 导航到押金页面
  navigateToDeposit: function() {
    this.checkLogin(() => {
      wx.navigateTo({
        url: '/pages/deposit/deposit'
      });
    });
  },

  // 导航到优惠券页面
  navigateToCoupon: function() {
    this.checkLogin(() => {
      wx.navigateTo({
        url: '/pages/coupon/coupon'
      });
    });
  },

  // 导航到骑行记录页面
  navigateToRideHistory: function() {
    this.checkLogin(() => {
      wx.navigateTo({
        url: '/pages/mileage_record/mileage_record'
      });
    });
  },

  // 导航到邀请好友页面
  navigateToInvite: function() {
    this.checkLogin(() => {
      wx.navigateTo({
        url: '/pages/invite/invite'
      });
    });
  },

  // 导航到关于我们页面
  navigateToAbout: function() {
    wx.navigateTo({
      url: '/pages/about/about'
    });
  },

  // 检查登录状态
  checkLogin: function(callback) {
    if (this.data.hasUserInfo) {
      callback && callback();
    } else {
      wx.showModal({
        title: '提示',
        content: '请先登录',
        confirmText: '去登录',
        success: (res) => {
          if (res.confirm) {
            this.login();
          }
        }
      });
    }
  },

  // 分享
  onShareAppMessage: function() {
    return {
      title: '共享电动车 - 绿色出行新选择',
      path: '/pages/index/index',
      imageUrl: '/assets/icons/share-image.png'
    };
  },

  // 添加绑定车辆的方法
  async bindVehicle() {
    if (!this.data.hasLogin) {
      wx.showModal({
        title: '提示',
        content: '您暂未登录，请先登录',
        showCancel: false
      });
      return;
    }
    
    // 扫码绑定车辆
    wx.scanCode({
      success: async (res) => {
        console.log('扫码结果：', res);
        
        try {
          wx.showLoading({
            title: '绑定中...',
          });
          
          // 解析二维码内容，获取车辆ID
          const vehicleId = this.parseVehicleQRCode(res.result);
          
          if (!vehicleId) {
            throw new Error('无效的车辆二维码');
          }
          
          // 调用绑定车辆API
          await this.bindVehicleToUser(vehicleId);
          
          // 更新绑定状态
          this.setData({
            hasBindVehicle: true
          });
          
          // 加载车辆信息
          await this.loadVehicleInfo();
          
          wx.showToast({
            title: '绑定成功',
            icon: 'success'
          });
          
        } catch (error) {
          console.error('绑定车辆失败:', error);
          wx.showToast({
            title: error.message || '绑定失败',
            icon: 'none'
          });
        } finally {
          wx.hideLoading();
        }
      },
      fail: () => {
        wx.showToast({
          title: '扫码失败',
          icon: 'none'
        });
      }
    });
  },

  // 解析车辆二维码
  parseVehicleQRCode(qrContent) {
    try {
      // 假设二维码格式为: vehicle://{vehicleId}
      if (qrContent.startsWith('vehicle://')) {
        return qrContent.replace('vehicle://', '');
      }
      
      // 或者直接是车辆ID
      if (qrContent.length > 10) {
        return qrContent;
      }
      
      return null;
    } catch (error) {
      console.error('解析二维码失败:', error);
      return null;
    }
  },

  // 绑定车辆到用户
  async bindVehicleToUser(vehicleId) {
    try {
      // 这里需要调用车辆绑定API
      // 假设有一个VehicleAPI.bindVehicleToUser方法
      const result = await this.callBindVehicleAPI(vehicleId);
      
      if (result.code !== 200) {
        throw new Error(result.message || '绑定失败');
      }
      
      return result;
    } catch (error) {
      throw error;
    }
  },

  // 调用绑定车辆API
  async callBindVehicleAPI(vehicleId) {
    try {
      const result = await VehicleBindingAPI.bindVehicleToUser(vehicleId, 1);
      return result;
    } catch (error) {
      throw error;
    }
  },

  // 加载车辆信息
  async loadVehicleInfo() {
    try {
      // 这里应该调用获取用户车辆信息的API
      const vehicleInfo = await this.getUserVehicleInfo();
      
      if (vehicleInfo) {
        this.setData({
          vehicleImei: vehicleInfo.imei || vehicleInfo.id,
          vehicleName: vehicleInfo.name,
          vehicleId: vehicleInfo.id
        });
      }
    } catch (error) {
      console.error('加载车辆信息失败:', error);
    }
  },

  // 获取用户车辆信息
  async getUserVehicleInfo() {
    try {
      const result = await VehicleBindingAPI.getUserVehicles();
      
      if (result.code === 200 && result.data.vehicles && result.data.vehicles.length > 0) {
        // 返回第一个绑定的车辆信息
        const vehicle = result.data.vehicles[0];
        return {
          id: vehicle.id,
          name: vehicle.name,
          imei: vehicle.imei
        };
      }
      
      return null;
    } catch (error) {
      console.error('获取用户车辆信息失败:', error);
      return null;
    }
  },

  // 导航到用户信息页面
  navigateToUserInfo: function() {
    if (!this.data.hasLogin) {
      // 未登录状态下点击显示登录弹窗
      this.showLoginModal();
      return;
    }
    
    // 调试：打印当前数据状态
    console.log('当前页面数据状态:', {
      hasLogin: this.data.hasLogin,
      userInfo: this.data.userInfo,
      phoneNumber: this.data.phoneNumber,
      showUserInfoPage: this.data.showUserInfoPage
    });
    
    // 已登录状态下显示用户信息页面
    this.setData({
      showUserInfoPage: true
    });
  },

  // 返回个人中心页面
  backToProfile: function() {
    this.setData({
      showUserInfoPage: false
    });
  },



  // 导航到服务协议页面
  navigateToService: function() {
    wx.navigateTo({
      url: '/pages/terms/service_agreement'
    });
  },

  // 导航到地址管理页面
  navigateToAddress: function() {
    wx.navigateTo({
      url: '/pages/address/address_management'
    });
  },

  // 退出登录
  async logoutUser() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            // 调用退出登录API
            await AuthAPI.logout();
          } catch (error) {
            console.error('退出登录API调用失败:', error);
          } finally {
            // 清除本地数据
            this.clearLoginData();
            
            wx.showToast({
              title: '已退出登录',
              icon: 'success'
            });
          }
        }
      }
    });
  },

  // 更新车辆名称的方法
  updateVehicleName: function(vehicleId, newName) {
    // 只有当当前显示的车辆ID与传入的ID匹配时才更新
    if (this.data.vehicleId === vehicleId) {
      this.setData({
        vehicleName: newName
      });
    }
  },

  // 初始化车辆数据
  initVehicleData: function() {
    if (this.data.hasBindVehicle) {
      const app = getApp();
      
      // 获取当前车辆信息
      const currentVehicle = app.globalData.currentVehicle || wx.getStorageSync('currentVehicle');
      
      if (currentVehicle) {
        this.setData({
          vehicleImei: currentVehicle.id,
          vehicleName: currentVehicle.name,
          vehicleId: currentVehicle.id
        });
      }
    }
  }
}); 