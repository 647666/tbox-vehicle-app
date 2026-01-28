Page({
  data: {
    name: '',
    latitude: 0,
    longitude: 0,
    markers: []
  },

  onLoad: function(options) {
    const { name, latitude, longitude } = options;
    
    this.setData({
      name: decodeURIComponent(name),
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      markers: [{
        id: 1,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        iconPath: '/assets/icons/vehicle.png',
        width: 30,
        height: 30
      }]
    });
  }
}) 