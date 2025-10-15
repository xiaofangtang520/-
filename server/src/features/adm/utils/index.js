/**
 * 管理员模块工具函数索引
 * 
 * 整合并导出管理员相关工具函数
 */

'use strict';

// 安全导入函数
const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    console.error(`导入模块 ${modulePath} 失败:`, error.message);
    return {}; // 返回空对象，避免解构赋值报错
  }
};

// 尝试导入数据库工具
const admDb = safeRequire('./admDb');

// 尝试导入错误处理工具 (优先尝试新命名，然后尝试旧命名)
const admError = safeRequire('./admError') || 
                 safeRequire('./errorHandler');

// 加载其他工具 (避免循环引用)
const formatters = safeRequire('./formatters');
const validators = safeRequire('./validators');
const helpers = safeRequire('./helpers');

// 默认错误处理函数实现
const defaultErrorHandler = (err, req, res, next) => {
  console.error('管理员模块默认错误处理:', err);
  res.status(500).json({
    success: false,
    message: '服务器内部错误',
    error: err.message
  });
};

// 导出整合后的工具函数
module.exports = {
  // 数据库工具
  connectDb: admDb.connectDb || (() => Promise.resolve()),
  queryDb: admDb.queryDb || (() => Promise.resolve([])),
  
  // 错误处理工具
  handleError: admError.handleError || defaultErrorHandler,
  createError: admError.createError || ((message, status = 500) => ({
    message,
    status,
    timestamp: new Date().toISOString()
  })),
  
  // 格式化工具
  ...formatters,
  
  // 验证工具
  ...validators,
  
  // 辅助函数
  ...helpers,
  
  // 确保关键功能即使缺少原始模块也能使用
  errorHandlerUtils: admError,
  
  // 简化访问
  catchAsync: admError.catchAsync,
  AdminError: admError.AdminError,
  AdminNotFoundError: admError.AdminNotFoundError
}; 