/**
 * 管理员用户功能模块控制器索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有管理员用户相关控制器
 *    - 提供统一的控制器访问接口
 * 
 * 2. 包含的控制器:
 *    - admUsrUsers: 管理员用户管理功能
 */

const adminUsersController = require('./admUsrUsers');

try {
  module.exports = {
    // 管理员用户管理功能
    ...adminUsersController
  }; 
} catch (error) {
  console.error('管理员用户控制器加载失败:', error);
  throw error;
} 