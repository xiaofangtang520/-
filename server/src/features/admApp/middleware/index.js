/**
 * 应用管理模块中间件导出文件
 */

// 导入中间件
const admAppAuth = require('./admAppAuth');

// 导出中间件
module.exports = {
  auth: admAppAuth
}; 