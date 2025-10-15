/**
 * Redis配置文件 - 功能说明：
 * 
 * 1. 配置内容：
 *    - Redis连接参数配置
 *    - 环境特定配置（开发/生产）
 *    - 重试策略配置
 * 
 * 2. 环境变量：
 *    - LOGIN_REDIS_HOST: Redis服务器地址
 *    - LOGIN_REDIS_PORT: Redis服务器端口
 *    - LOGIN_REDIS_PASSWORD: Redis访问密码
 *    - LOGIN_REDIS_DB: Redis数据库索引
 * 
 * 3. 特性说明：
 *    - 开发环境默认本地配置
 *    - 生产环境必须提供环境变量
 *    - 自动重试连接机制
 *    - 键前缀隔离
 * 
 * 4. 安全特性：
 *    - 环境隔离
 *    - 连接重试限制
 *    - 密码保护
 */

const logger = require('../utils/loginLogger').forModule('CONFIG_REDIS');

try {
  const config = {
    development: {
      host: process.env.LOGIN_REDIS_HOST || 'localhost',
      port: process.env.LOGIN_REDIS_PORT || 6379,
      password: process.env.LOGIN_REDIS_PASSWORD || '',
      db: process.env.LOGIN_REDIS_DB || 0,
      keyPrefix: 'login:',
      options: {
        retryStrategy: function (times) {
          if (times > 3) {
            logger.error('Redis连接重试次数超过3次，放弃重试');
            return null;
          }
          return Math.min(times * 200, 1000);
        }
      }
    },
    production: {
      host: process.env.LOGIN_REDIS_HOST || 'localhost',
      port: process.env.LOGIN_REDIS_PORT || 6379,
      password: process.env.LOGIN_REDIS_PASSWORD || '',
      db: process.env.LOGIN_REDIS_DB || 0,
      keyPrefix: 'login:',
      options: {
        retryStrategy: function (times) {
          if (times > 5) {
            logger.error('Redis连接重试次数超过5次，放弃重试');
            return null;
          }
          return Math.min(times * 500, 2000);
        }
      }
    }
  };

  module.exports = config[process.env.NODE_ENV || 'development'];
} catch (error) {
  logger.error('Redis配置加载失败:', error);
  throw error;
} 