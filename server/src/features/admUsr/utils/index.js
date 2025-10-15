/**
 * 管理员用户模块工具索引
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

// 尝试导入错误处理工具
const errorUtils = safeRequire('./admUsrError') || 
                 safeRequire('./errorHandler');

// 自定义错误类
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// 异步错误捕获函数
const catchAsync = fn => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// 处理错误的函数
const handleError = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
};

// 导出工具函数
module.exports = {
  // 从导入的模块中获取工具函数，如果不存在就使用默认实现
  AppError: errorUtils.AppError || AppError,
  catchAsync: errorUtils.catchAsync || catchAsync,
  handleError: errorUtils.handleError || handleError,
  
  // 添加其他可能需要的工具函数
  validateEmail: (email) => {
    const re = /\S+@\S+\.\S+/;
    return re.test(email);
  },
  
  formatDate: (date) => {
    return new Date(date).toISOString().split('T')[0];
  }
}; 