/**
 * 通知功能模块过滤器索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有通知相关过滤器
 *    - 提供统一的过滤器访问接口
 * 
 * 2. 包含的过滤器:
 *    - notcFilters: 通知过滤器
 */

const noticeFilter = require('./notcFilter');

try {
  module.exports = {
    // 通知过滤器
    ...noticeFilter
  }; 
} catch (error) {
  console.error('通知过滤器加载失败:', error);
  throw error;
} 