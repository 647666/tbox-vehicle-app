// shop.js
import { checkPageLoginStatus } from '../../utils/auth.js';

Page({
  data: {
    hasLogin: false,
    userInfo: null,
    phoneNumber: '',
    searchKeyword: '',
    banners: [
      {
        id: 1,
        imageUrl: '/assets/icons/1999.png'
      },
      {
        id: 2,
        imageUrl: '/assets/icons/3699.png'
      },
      {
        id: 3,
        imageUrl: '/assets/icons/7999.png'
      }
    ],
    categories: [
      {
        id: 1,
        name: '电动车',
        iconUrl: '/assets/icons/ai_vehicle.png'
      },
      {
        id: 2,
        name: '配件',
        iconUrl: '/assets/icons/settings.png'
      },
      {
        id: 3,
        name: '电池',
        iconUrl: '/assets/icons/battery.png'
      },
      {
        id: 4,
        name: '周边',
        iconUrl: '/assets/icons/share.png'
      }
    ],
    
    hotProducts: [
      {
        id: 1,
        name: '【优惠套装】 5G智能中控盒 + 智能电控坐垫锁',
        imageUrl: '/assets/icons/box1.png',
        price: '299.00'
      },
      {
        id: 2,
        name: '5G智能中控云盒/普通车升级AI智能车/手机远程控制车辆/北斗卫星定位/手机NFC',
        imageUrl: '/assets/icons/box2.png',
        price: '199.00'
      },
      {
        id: 3,
        name: '智能电控坐垫锁',
        imageUrl: '/assets/icons/lock.png',
        price: '69.00'
      },
      {
        id: 4,
        name: '立马AI智能车CG-1',
        imageUrl: '/assets/icons/2499.png',
        price: '2499.00'
      }
    ],
    
    // 添加电动车商品列表
    vehicleProducts: [
      {
        id: 101,
        name: 'T1智能电动车',
        imageUrl: '/assets/icons/1999.png',
        price: '1999.00'
      },
      {
        id: 102,
        name: 'T2智能电动车',
        imageUrl: '/assets/icons/3699.png',
        price: '3699.00'
      },
      {
        id: 103,
        name: 'T3智能电动车',
        imageUrl: '/assets/icons/7999.png',
        price: '7999.00'
      },
      {
        id: 104,
        name: 'T4智能电动车',
        imageUrl: '/assets/icons/2499.png',
        price: '2499.00'
      }
    ],
    
    // 添加配件商品列表
    accessoryProducts: [
      {
        id: 201,
        name: '【优惠套装】 5G智能中控盒 + 智能电控坐垫锁',
        imageUrl: '/assets/icons/box1.png',
        price: '299.00'
      },
      {
        id: 202,
        name: '车5G智能中控云盒/普通车升级AI智能车/手机远程控制车辆/北斗卫星定位/手机NFC',
        imageUrl: '/assets/icons/box2.png',
        price: '199.00'
      },
      {
        id: 203,
        name: '智能电控坐垫锁',
        imageUrl: '/assets/icons/lock.png',
        price: '69.00'
      }
    ],
    
    // 添加当前显示的商品列表类型
    currentProductType: 'hot'
  },

  onLoad: function() {
    // 页面加载时执行
  },

  onShow: function() {
    // 页面显示时检查登录状态
    checkPageLoginStatus(this);
    
    // 页面显示时执行，恢复到热门商品状态
    this.setData({
      currentProductType: 'hot'
    });
  },

  // 搜索输入
  onSearchInput: function(e) {
    this.setData({
      searchKeyword: e.detail.value
    });
    
    // 可以在这里实现实时搜索
    if (e.detail.value.length > 0) {
      this.searchProducts(e.detail.value);
    }
  },

  // 搜索商品
  searchProducts: function(keyword) {
    // 实现搜索逻辑
    console.log('搜索关键词:', keyword);
  },

  // 导航到分类页面
  navigateToCategory: function(e) {
    const categoryId = e.currentTarget.dataset.id;
    
    // 根据点击的分类ID切换商品显示或显示提示
    if (categoryId === 1) {
      this.setData({
        currentProductType: 'vehicle'
      });
    } else if (categoryId === 2) {
      this.setData({
        currentProductType: 'accessory'
      });
    } else if (categoryId === 3 || categoryId === 4) {
      // 对于电池(id3)和周边(id4)显示提示
      wx.showToast({
        title: '暂无此类商品',
        icon: 'none',
        duration: 2000
      });
    } else {
      // 其他分类正常跳转
      wx.navigateTo({
        url: `/pages/category/category?id=${categoryId}`
      });
    }
  },

  // 导航到商品详情页面
  navigateToProduct: function(e) {
    const productId = e.currentTarget.dataset.id;
    
    // 显示商品已售罄的提示
    wx.showToast({
      title: '商品已售罄',
      icon: 'none',
      duration: 2000
    });
    
    // 商品售罄，不跳转到详情页
    // 如果后期需要恢复跳转功能，可以取消下面注释
    /*
    wx.navigateTo({
      url: `/pages/product/product?id=${productId}`
    });
    */
  }
}); 