# 智能电动车车联网微信小程序

基于T-Box智能终端和微信小程序平台开发的双轮电动车车联网管理系统，实现车辆远程控制、实时定位追踪、NFC管理等功能。

## ✨ 功能特点

- 🚗 **车辆管理** - 车辆信息查看、状态监控、多车辆管理
- 🔓 **远程控制** - 一键开锁/关锁、寻车功能
- 📍 **实时定位** - GPS定位、轨迹追踪、历史路径查看
- 🎫 **NFC管理** - NFC卡片添加、删除、查询、快速解锁
- 🔋 **电池监控** - 实时电量显示、电池状态监控
- 🗺️ **地图功能** - 附近车辆查找、导航、位置分享
- 🛒 **商城服务** - 商品浏览、订单管理
- 🔧 **维修服务** - 上门维修预约、维修记录
- 💰 **钱包系统** - 余额管理、充值、优惠券
- 👤 **用户中心** - 个人信息、设置、邀请好友

## 🛠️ 技术栈

- **前端框架**: 微信小程序 (WXML/WXSS/JavaScript)
- **后端通讯**: Django RESTful API
- **实时通讯**: WebSocket (WSS)
- **数据库**: InfluxDB (时序数据), MySQL
- **地图服务**: 微信地图API
- **认证方式**: JWT Token
- **硬件集成**: T-Box智能终端

## 📁 项目结构

```
├── api/                    # API接口模块
│   ├── auth.js            # 用户认证
│   ├── vehicleApi.js      # 车辆相关API
│   ├── nfcApi.js          # NFC管理API
│   ├── vehicleLocationApi.js  # 定位相关API
│   ├── influxdbApi.js     # InfluxDB实时数据API
│   └── ...
├── pages/                  # 页面目录
│   ├── index/             # 首页（车辆控制）
│   ├── map/               # 地图页面
│   ├── nfc/               # NFC管理
│   ├── vehicle_location/  # 车辆定位
│   ├── profile/           # 个人中心
│   └── ...
├── utils/                  # 工具类
│   ├── vehicleController.js    # 车辆控制器
│   ├── websocketListener.js    # WebSocket监听器
│   └── errorHandler.js         # 错误处理
├── assets/                 # 静态资源
│   └── icons/             # 图标资源
├── app.js                  # 应用入口
├── app.json                # 应用配置
├── app.wxss                # 全局样式
└── project.config.json     # 项目配置
```

## 🚀 快速开始

### 环境要求

- 微信开发者工具 1.06.2306201 及以上版本
- 小程序基础库 2.19.4 及以上版本
- Node.js (可选，用于npm包管理)

### 安装步骤

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd 短途电动车用户端前端
   ```

2. **使用微信开发者工具打开项目**
   - 打开微信开发者工具
   - 选择"导入项目"
   - 选择项目目录
   - 输入你的小程序AppID（测试可使用测试号）

3. **配置API地址**
   
   编辑 `api/config.js` 或 `api/localConfig.js`，配置后端API地址：
   ```javascript
   const API_CONFIG = {
     BASE_URL: 'https://your-domain.com/api/v1',
     WS_BASE_URL: 'wss://your-domain.com/car/ws'
   };
   ```

4. **配置小程序AppID**
   
   编辑 `project.config.json`：
   ```json
   {
     "appid": "your-appid-here"
   }
   ```

5. **编译运行**
   - 在微信开发者工具中点击"编译"
   - 使用预览功能在手机上测试

## ⚙️ 配置说明

### API配置

项目支持多环境配置，可在 `api/localConfig.js` 中设置：

```javascript
export const LOCAL_CONFIG = {
  DEVELOPMENT: {
    MINI_API_BASE_URL: 'https://your-dev-api.com/api/v1',
    CAR_API_BASE_URL: 'https://your-dev-api.com/car',
    WS_BASE_URL: 'wss://your-dev-api.com/car/ws'
  },
  PRODUCTION: {
    // 生产环境配置
  }
};
```

### 地图配置

在 `app.json` 中配置地图相关权限：

```json
{
  "permission": {
    "scope.userLocation": {
      "desc": "你的位置信息将用于小程序位置接口的效果展示"
    }
  }
}
```

## 📱 主要功能模块

### 车辆控制
- 远程开锁/关锁
- 寻车功能
- 车辆状态实时监控
- 电池电量显示

### 定位追踪
- 实时GPS定位
- 历史轨迹查看
- 位置分享
- InfluxDB实时数据推送

### NFC管理
- NFC卡片添加/删除
- NFC卡片查询
- 快速解锁功能
- 卡片管理

### 其他功能
- 商城购物
- 维修预约
- 钱包充值
- 用户管理

## ⚠️ 注意事项

1. **位置权限**: 小程序需要用户授权获取位置信息
2. **真机调试**: NFC功能需要在真机上测试
3. **API密钥**: 地图功能需要配置相应的API密钥
4. **网络环境**: WebSocket连接需要稳定的网络环境
5. **隐私配置**: `project.private.config.json` 已加入 `.gitignore`，不会上传到仓库

## 🔧 开发说明

### 代码规范

- 使用ES6+语法
- 遵循微信小程序开发规范
- 统一使用Promise处理异步操作
- API调用统一通过 `api/` 目录下的模块

### 调试技巧

- 使用微信开发者工具的调试功能
- 查看Network面板监控API请求
- 使用Console查看日志输出
- 真机调试查看实际运行效果

## 📄 License

本项目采用 MIT License。

## 👥 贡献

欢迎提交 Issue 和 Pull Request！

## 📞 联系方式

如有问题或建议，请通过 Issue 反馈。

---

**注意**: 本项目为车联网系统前端部分，需要配合后端服务器和T-Box硬件使用。
