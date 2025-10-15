/**
 * 通知功能模块格式化工具索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有通知相关格式化工具
 *    - 提供统一的格式化工具访问接口
 * 
 * 2. 包含的格式化工具:
 *    - notcFormatters: 通知格式化工具
 */

const noticeFormatter = require('./notcFormatter');

try {
  module.exports = {
    // 通知格式化工具
    ...noticeFormatter
  }; 
} catch (error) {
  console.error('通知格式化工具加载失败:', error);
  throw error;
} 