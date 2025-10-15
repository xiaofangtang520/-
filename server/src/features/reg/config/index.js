/**
 * 注册功能模块配置索引
 * 
 * 本文件负责集中导出所有与注册相关的配置
 */

const rateLimitConfig = require('./regRateLimit');
const redisConfig = require('./regRedis');

module.exports = {
  // 速率限制配置
  rateLimit: rateLimitConfig,
  
  // Redis配置
  redis: redisConfig
}; 