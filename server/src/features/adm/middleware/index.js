/**
 * 管理员功能模块中间件索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有管理员相关中间件
 *    - 提供统一的中间件访问接口
 * 
 * 2. 包含的中间件:
 *    - auth: 认证相关中间件
 *    - roleMiddleware: 角色权限中间件
 *    - validators: 数据验证中间件
 */

const auth = require('./admAuth');
const roleMiddleware = require('./admRole');
const validators = require('./admValidators');

try {
  module.exports = {
    // 认证相关中间件
    ...auth,
    
    // 角色权限中间件
    ...roleMiddleware,
    
    // 数据验证中间件
    ...validators
  }; 
} catch (error) {
  console.error('管理员中间件加载失败:', error);
  throw error;
} 