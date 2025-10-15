/**
 * 注册功能模块工具集索引
 * 
 * 集中导出所有工具类
 */

const dbUtils = require('./regDb');
const deviceDetectorUtils = require('./regDevice');
const errorHandlerUtils = require('./regErrorHandler');
const errorsUtils = require('./errors');

module.exports = {
  // 数据库工具
  dbUtils,
  
  // 设备检测工具
  deviceDetectorUtils,
  
  // 错误处理工具
  errorHandlerUtils,
  
  // 错误类型定义
  ...errorsUtils
}; 