/**
 * 通知功能模块验证工具索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有通知相关验证工具
 *    - 提供统一的验证工具访问接口
 * 
 * 2. 包含的验证工具:
 *    - notcValidators: 通知验证工具
 */

const noticeValidator = require('./notcValidator');

try {
  module.exports = {
    // 通知验证工具
    ...noticeValidator
  }; 
} catch (error) {
  console.error('通知验证工具加载失败:', error);
  throw error;
} 