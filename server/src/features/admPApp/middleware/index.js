/**
 * 管理员合作伙伴申请功能模块中间件索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有管理员合作伙伴申请相关中间件
 *    - 提供统一的中间件访问接口
 * 
 * 2. 包含的中间件:
 *    - admPAppRole: 角色权限中间件
 */

const roleMiddleware = require('./admPAppRole');

try {
  module.exports = {
    // 角色权限中间件
    ...roleMiddleware
  }; 
} catch (error) {
  console.error('管理员合作伙伴申请中间件加载失败:', error);
  throw error;
} 