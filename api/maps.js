// maps.js - 地图相关API
import request from './request.js';

class MapsAPI {
  // 获取位置详情
  async getLocationDetail(latitude, longitude) {
    return await request.get('/map/location', {
      latitude,
      longitude
    });
  }

  // 搜索位置
  async searchLocations(keyword, options = {}) {
    const {
      region,
      latitude,
      longitude,
      page = 1,
      size = 10
    } = options;

    return await request.get('/map/search', {
      keyword,
      region,
      latitude,
      longitude,
      page,
      size
    });
  }

  // 路径规划
  async getRoute(originLat, originLng, destLat, destLng, mode = 'walking') {
    return await request.get('/map/route', {
      origin_latitude: originLat,
      origin_longitude: originLng,
      dest_latitude: destLat,
      dest_longitude: destLng,
      mode
    });
  }

  // 获取停车场列表
  async getParkingLots(latitude, longitude, radius = 5000) {
    return await request.get('/map/parking-lots', {
      latitude,
      longitude,
      radius
    });
  }

  // 获取充电站列表
  async getChargingStations(latitude, longitude, radius = 5000) {
    return await request.get('/map/charging-stations', {
      latitude,
      longitude,
      radius
    });
  }

  // 获取服务区域
  async getServiceAreas() {
    return await request.get('/map/service-areas');
  }

  // 获取热力图数据
  async getHeatMapData(bounds) {
    return await request.get('/map/heat-map', {
      bounds: JSON.stringify(bounds)
    });
  }

  // 获取附近设施
  async getNearbyFacilities(latitude, longitude, radius = 5000, types = []) {
    return await request.get('/map/facilities', {
      latitude,
      longitude,
      radius,
      types: types.join(',')
    });
  }

  // 获取地址解析
  async geocode(address) {
    return await request.get('/map/geocode', {
      address
    });
  }

  // 获取逆地址解析
  async reverseGeocode(latitude, longitude) {
    return await request.get('/map/reverse-geocode', {
      latitude,
      longitude
    });
  }

  // 获取行政区划
  async getAdministrativeRegions() {
    return await request.get('/map/administrative-regions');
  }

  // 获取交通信息
  async getTrafficInfo(bounds) {
    return await request.get('/map/traffic', {
      bounds: JSON.stringify(bounds)
    });
  }

  // 获取天气信息
  async getWeatherInfo(latitude, longitude) {
    return await request.get('/map/weather', {
      latitude,
      longitude
    });
  }

  // 获取POI详情
  async getPOIDetail(poiId) {
    return await request.get(`/map/poi/${poiId}`);
  }

  // 获取推荐路线
  async getRecommendedRoutes(originLat, originLng, destLat, destLng, preferences = {}) {
    return await request.get('/map/recommended-routes', {
      origin_latitude: originLat,
      origin_longitude: originLng,
      dest_latitude: destLat,
      dest_longitude: destLng,
      preferences: JSON.stringify(preferences)
    });
  }
}

export default new MapsAPI(); 