/**
 * 管理员合作伙伴功能模块工具函数索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有管理员合作伙伴相关工具函数
 *    - 提供统一的工具函数访问接口
 * 
 * 2. 包含的工具:
 *    - admPtnDb: 数据库相关工具函数
 *    - admPtnErrorHandler: 错误处理工具函数
 *    - admPtnError: 错误类型定义和错误捕获函数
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

// 尝试导入错误处理和其他工具
const errorUtils = safeRequire('./admPtnError') || {};
const dbUtils = safeRequire('./admPtnDb') || {};
const formatUtils = require('./index');
const validateUtils = require('./index');

// 创建错误类
class AdmPtnError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    
    Error.captureStackTrace(this, this.constructor);
  }
}

// 异步错误捕获函数
const catchAsync = fn => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// 错误处理函数
const handleError = (err, req, res, next) => {
  console.error('管理员合作伙伴模块错误:', err);
  
  const statusCode = err.statusCode || 500;
  const message = err.message || '服务器内部错误';
  
  res.status(statusCode).json({
    success: false,
    status: err.status || 'error',
    message
  });
};

// 数据库连接函数
const connectDb = async () => {
  console.log('使用默认数据库连接');
  return {};
};

// 数据库查询函数
const queryDb = async (sql, params = []) => {
  console.log('执行SQL查询:', sql);
  return [];
};

// 导出工具函数
module.exports = {
  // 错误处理工具
  AdmPtnError: errorUtils.AdmPtnError || AdmPtnError,
  catchAsync: errorUtils.catchAsync || catchAsync,
  handleError: errorUtils.handleError || handleError,
  
  // 数据库工具
  connectDb: dbUtils.connectDb || connectDb,
  queryDb: dbUtils.queryDb || queryDb,
  
  // 格式工具
  formatDate: formatUtils.formatDate || (date => new Date(date).toISOString()),
  formatPartner: formatUtils.formatPartner || (data => data),
  
  // 验证工具
  isValidEmail: validateUtils.isValidEmail || (email => /\S+@\S+\.\S+/.test(email)),
  isValidPhone: validateUtils.isValidPhone || (phone => phone && phone.length >= 10)
}; 