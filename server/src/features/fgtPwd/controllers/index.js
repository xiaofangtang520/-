/**
 * 忘记密码功能模块控制器索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有忘记密码相关控制器
 *    - 提供统一的控制器访问接口
 * 
 * 2. 包含的控制器:
 *    - passwordController: 密码重置管理功能
 */

const passwordController = require('./passwordController');

try {
  module.exports = {
    // 密码重置管理功能
    ...passwordController
  }; 
} catch (error) {
  console.error('忘记密码控制器加载失败:', error);
  throw error;
} 