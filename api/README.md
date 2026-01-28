# 智能电动车前端API使用说明

## 概述

本项目提供了一套完整的API模块，用于智能电动车小程序的前后端交互。所有API都支持微信小程序和Web环境，并提供了统一的错误处理和状态管理。

## 目录结构

```
api/
├── config.js          # 基础配置文件
├── request.js         # 请求工具类
├── auth.js           # 用户认证API
├── vehicleApi.js     # 车辆相关API
├── maps.js           # 地图相关API
├── orderApi.js       # 订单相关API
├── walletApi.js      # 钱包相关API
├── shopApi.js        # 商城相关API
├── repairApi.js      # 维修相关API
├── examples.js       # 使用示例
└── index.js          # 统一导出文件

utils/
└── errorHandler.js   # 错误处理工具
```

## 快速开始

### 1. 基础配置

首先在 `config.js` 中配置你的API地址：

```javascript
// api/config.js
const API_CONFIG = {
  BASE_URL: 'https://your-domain.com/api/v1',  // 修改为你的API地址
  TIMEOUT: 10000,
  HEADERS: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
};
```

### 2. 导入API模块

```javascript
// 方式1：统一导入
import { AuthAPI, VehicleAPI, MapsAPI } from './api/index.js';

// 方式2：单独导入
import AuthAPI from './api/auth.js';
import VehicleAPI from './api/vehicleApi.js';
```

### 3. 使用示例

#### 登录流程

```javascript
import { AuthAPI } from './api/index.js';
import ErrorHandler from './utils/errorHandler.js';

// 微信登录
async function handleWxLogin() {
  try {
    ErrorHandler.showLoading('登录中...');
    
    // 获取微信登录code
    const code = await getWxCode();
    
    // 调用登录API
    const result = await AuthAPI.wxLogin(code);
    
    if (result.code === 200) {
      // 保存token
      localStorage.setItem('token', result.data.token);
      ErrorHandler.showSuccess('登录成功');
    }
  } catch (error) {
    ErrorHandler.handle(error, '登录');
  } finally {
    ErrorHandler.hideLoading();
  }
}
```

#### 车辆解锁

```javascript
import { VehicleAPI } from './api/index.js';

async function unlockVehicle(vehicleId, latitude, longitude) {
  try {
    const result = await VehicleAPI.unlockVehicle(vehicleId, latitude, longitude);
    
    if (result.code === 200) {
      console.log('解锁成功:', result.data);
    }
  } catch (error) {
    console.error('解锁失败:', error);
  }
}
```

## API模块说明

### 1. AuthAPI - 用户认证

```javascript
// 微信登录
AuthAPI.wxLogin(code)

// 获取用户信息
AuthAPI.getUserProfile()

// 更新用户信息
AuthAPI.updateUserProfile(data)

// 绑定手机号
AuthAPI.bindPhone(phoneNumber, code)

// 发送验证码
AuthAPI.sendVerificationCode(phoneNumber)
```

### 2. VehicleAPI - 车辆管理

```javascript
// 获取附近车辆
VehicleAPI.getNearbyVehicles(latitude, longitude, radius)

// 解锁车辆
VehicleAPI.unlockVehicle(vehicleId, latitude, longitude)

// 锁定车辆
VehicleAPI.lockVehicle(vehicleId, latitude, longitude, orderId)

// 寻找车辆
VehicleAPI.findVehicle(vehicleId, timeout = 30)

// 获取车辆详情
VehicleAPI.getVehicleDetail(vehicleId)
```

### 3. MapsAPI - 地图服务

```javascript
// 搜索位置
MapsAPI.searchLocations(keyword, options)

// 路径规划
MapsAPI.getRoute(originLat, originLng, destLat, destLng, mode)

// 获取停车场
MapsAPI.getParkingLots(latitude, longitude, radius)

// 获取充电站
MapsAPI.getChargingStations(latitude, longitude, radius)
```

### 4. OrderAPI - 订单管理

```javascript
// 获取骑行订单
OrderAPI.getRideOrders(page, size, status)

// 创建骑行订单
OrderAPI.createRideOrder(orderData)

// 完成骑行订单
OrderAPI.completeRideOrder(orderId, endLocation)

// 获取订单统计
OrderAPI.getOrderStats()
```

### 5. WalletAPI - 钱包管理

```javascript
// 获取钱包余额
WalletAPI.getBalance()

// 充值
WalletAPI.recharge(amount, paymentMethod)

// 提现
WalletAPI.withdraw(amount, bankInfo)

// 获取交易记录
WalletAPI.getTransactions(page, size, type)
```

### 6. ShopAPI - 商城服务

```javascript
// 获取商品列表
ShopAPI.getProducts(options)

// 获取商品详情
ShopAPI.getProductDetail(productId)

// 添加到购物车
ShopAPI.addToCart(productId, quantity)

// 创建订单
ShopAPI.createOrder(orderData)
```

### 7. RepairAPI - 维修服务

```javascript
// 获取维修点
RepairAPI.getRepairShops(latitude, longitude, radius)

// 创建维修订单
RepairAPI.createRepairOrder(orderData)

// 获取维修进度
RepairAPI.getRepairProgress(orderId)

// 提交维修评价
RepairAPI.submitRepairReview(orderId, reviewData)
```

## 错误处理

项目提供了统一的错误处理机制：

```javascript
import ErrorHandler from './utils/errorHandler.js';

// 显示错误信息
ErrorHandler.showError('操作失败');

// 显示成功信息
ErrorHandler.showSuccess('操作成功');

// 显示加载状态
ErrorHandler.showLoading('加载中...');
ErrorHandler.hideLoading();

// 包装异步函数
const result = await ErrorHandler.wrapAsync(async () => {
  return await someAPI();
}, '操作名称');

// 重试机制
const result = await ErrorHandler.retry(async () => {
  return await someAPI();
}, 3, 1000);
```

## 环境适配

API模块自动适配微信小程序和Web环境：

- **微信小程序**: 使用 `wx.request` 和 `wx.showToast` 等API
- **Web环境**: 使用 `fetch` 和 `alert` 等API

## 最佳实践

### 1. 错误处理

```javascript
try {
  const result = await VehicleAPI.unlockVehicle(vehicleId, lat, lng);
  if (result.code === 200) {
    // 处理成功
  } else {
    // 处理业务错误
    ErrorHandler.showError(result.message);
  }
} catch (error) {
  // 处理网络错误
  ErrorHandler.handle(error, '解锁车辆');
}
```

### 2. 加载状态

```javascript
async function loadData() {
  try {
    ErrorHandler.showLoading('加载中...');
    const result = await API.getData();
    // 处理数据
  } catch (error) {
    ErrorHandler.handle(error, '加载数据');
  } finally {
    ErrorHandler.hideLoading();
  }
}
```

### 3. 重试机制

```javascript
const result = await ErrorHandler.retry(async () => {
  return await VehicleAPI.unlockVehicle(vehicleId, lat, lng);
}, 3, 1000);
```

### 4. 网络状态检查

```javascript
const isOnline = await ErrorHandler.checkNetworkStatus();
if (!isOnline) {
  return;
}
```

## 注意事项

1. **Token管理**: 确保在登录成功后正确保存token，API会自动在请求头中添加认证信息
2. **错误处理**: 始终使用 `ErrorHandler` 处理错误，避免直接使用 `console.error`
3. **加载状态**: 在异步操作中显示加载状态，提升用户体验
4. **重试机制**: 对于重要的网络请求，建议使用重试机制
5. **环境检测**: API会自动检测运行环境，无需手动判断

## 更新日志

- v1.0.0: 初始版本，支持基础API功能
- v1.1.0: 添加错误处理和重试机制
- v1.2.0: 支持Web环境，优化环境适配
- v1.3.0: 添加完整的使用示例和文档

## 技术支持

如有问题，请参考：
1. 查看 `examples.js` 中的使用示例
2. 检查 `errorHandler.js` 中的错误处理逻辑
3. 确认 `config.js` 中的API配置是否正确 