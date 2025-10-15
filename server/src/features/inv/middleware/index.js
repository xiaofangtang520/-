/**
 * 邀请功能模块中间件索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有邀请相关中间件
 *    - 提供统一的中间件访问接口
 * 
 * 2. 包含的中间件:
 *    - validators: 数据验证中间件
 *    - rateLimiter: 请求限流中间件
 */

const validators = require('./validators');
const rateLimiter = require('./rateLimiter');

try {
  module.exports = {
    // 数据验证中间件
    ...validators,
    
    // 请求限流中间件
    ...rateLimiter
  }; 
} catch (error) {
  console.error('邀请中间件加载失败:', error);
  throw error;
} 