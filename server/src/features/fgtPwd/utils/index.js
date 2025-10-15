/**
 * 忘记密码功能模块工具函数索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有忘记密码相关工具函数
 *    - 提供统一的工具函数访问接口
 * 
 * 2. 包含的工具:
 *    - db: 数据库相关工具函数
 *    - errorHandler: 错误处理工具函数
 */

const db = require('./db');
const errorHandler = require('./errorHandler');

try {
  module.exports = {
    // 数据库相关工具函数
    ...db,
    
    // 错误处理工具函数
    ...errorHandler
  }; 
} catch (error) {
  console.error('忘记密码工具函数加载失败:', error);
  throw error;
} 