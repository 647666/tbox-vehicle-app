module.exports = {
  testEnvironment: 'node',
  transform: {},
  moduleFileExtensions: ['js', 'json'],
  testMatch: ['**/tests/**/*.test.js'],
  globals: {
    // 模拟微信小程序环境
    wx: {}
  }
}; 
