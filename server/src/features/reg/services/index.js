/**
 * 注册功能模块服务索引
 * 
 * 本文件负责集中导出所有与注册相关的服务
 */

// 准备服务对象
const services = {};

// 安全地加载服务
try {
  services.registrationService = require('./regRegistration');
} catch (error) {
  console.error('加载registrationService失败:', error.message);
  services.registrationService = {};
}

try {
  services.dbService = require('./regDb');
  // 添加数据库服务别名
  services.database = services.dbService;
} catch (error) {
  console.error('加载dbService失败:', error.message);
  services.dbService = {};
  services.database = {};
}

try {
  services.redisService = require('./regRedis');
} catch (error) {
  console.error('加载redisService失败:', error.message);
  services.redisService = {};
}

try {
  services.rateLimitService = require('./regRateLimit');
} catch (error) {
  console.error('加载rateLimitService失败:', error.message);
  services.rateLimitService = {};
}

// 导出所有服务
module.exports = services; 