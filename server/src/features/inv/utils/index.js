/**
 * 邀请功能模块工具函数索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有邀请相关工具函数
 *    - 提供统一的工具函数访问接口
 * 
 * 2. 包含的工具:
 *    - db: 数据库相关工具函数
 *    - codeGenerator: 邀请码生成工具函数
 *    - errorHandler: 错误处理工具函数
 */

const db = require('./db');
const codeGenerator = require('./codeGenerator');
const errorHandler = require('./errorHandler');

try {
  module.exports = {
    // 数据库相关工具函数
    ...db,
    
    // 邀请码生成工具函数
    ...codeGenerator,
    
    // 错误处理工具函数
    ...errorHandler
  }; 
} catch (error) {
  console.error('邀请工具函数加载失败:', error);
  throw error;
} 