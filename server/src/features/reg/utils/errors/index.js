/**
 * 注册错误处理工具集索引
 * 
 * 集中导出所有错误处理工具类
 */

const registerErrors = require('./regErrors');

module.exports = {
  // 错误类型定义
  ...registerErrors
}; 