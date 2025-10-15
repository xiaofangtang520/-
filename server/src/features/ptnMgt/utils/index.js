/**
 * 合作伙伴管理功能模块工具集索引
 * 
 * 集中导出所有工具类
 */

const dbUtils = require('./ptnMgtDb');
const errorHandlerUtils = require('./ptnMgtError');

module.exports = {
  // 数据库工具
  dbUtils,
  
  // 错误处理工具
  errorHandlerUtils,
  
  // 常用函数直接导出
  db: dbUtils,
  handleError: errorHandlerUtils.handleError,
  asyncHandler: errorHandlerUtils.asyncHandler
}; 