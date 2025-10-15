/**
 * 忘记密码功能模块脚本索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有忘记密码相关脚本
 *    - 提供统一的脚本访问接口
 * 
 * 2. 包含的脚本:
 *    - fgtPwdTable: 创建密码重置表脚本
 */

const fgtPwdTable = require('./fgtPwdTable');

try {
  module.exports = {
    // 创建密码重置表脚本
    fgtPwdTable
  }; 
} catch (error) {
  console.error('忘记密码脚本加载失败:', error);
  throw error;
} 