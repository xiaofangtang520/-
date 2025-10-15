/**
 * 用户模块配置中心
 * 
 * 功能说明：
 * 1. 整合所有用户相关的配置项
 * 2. 管理用户模块的Redis缓存设置
 * 3. 管理用户请求频率限制
 * 4. 提供环境变量支持
 * 
 * 配置项包括：
 * - Redis连接参数
 * - 请求频率限制
 */

const path = require('path');
const dotenv = require('dotenv');

// 导入所有配置模块
const { userRateLimit } = require('./userRateLimit');
const { userRedis } = require('./userRedis');

let config;
let exportConfig;

try {
  // 加载环境变量
  dotenv.config({ path: path.join(__dirname, '../../../../.env') });
  
  // 基础连接配置
  config = {
    // Redis连接配置
    redis: {
      host: process.env.USER_REDIS_HOST || 'localhost',
      port: parseInt(process.env.USER_REDIS_PORT) || 6379,
      password: process.env.USER_REDIS_PASSWORD || '',
      db: parseInt(process.env.USER_REDIS_DB) || 0,
      keyPrefix: 'user:'
    },

    // 环境配置
    env: process.env.NODE_ENV || 'development',
  };

  // 构建导出配置
  exportConfig = {
    ...config,
    redis: userRedis,
    rateLimit: userRateLimit
  };
} catch (error) {
  console.error('加载用户模块配置失败:', error);
  throw error;
}

module.exports = exportConfig; 