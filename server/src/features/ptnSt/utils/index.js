/**
 * 合作伙伴状态工具函数索引
 * 
 * 本文件负责集中导出所有与合作伙伴状态相关的工具函数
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

// 导入工具
const ptnStError = safeRequire('./ptnStError');
const ptnStDb = safeRequire('./ptnStDb');

// 异步错误捕获函数
const catchAsync = fn => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// 错误处理函数
const handleError = (err, req, res, next) => {
  console.error('合作伙伴状态模块错误:', err);
  
  const statusCode = err.statusCode || 500;
  const message = err.message || '服务器内部错误';
  
  res.status(statusCode).json({
    success: false,
    message: message
  });
};

// 创建错误类
class PartnerStatusError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    
    Error.captureStackTrace(this, this.constructor);
  }
}

// 导出工具函数
module.exports = {
  // 错误处理工具
  PartnerStatusError: ptnStError.PartnerStatusError || PartnerStatusError,
  catchAsync: ptnStError.catchAsync || catchAsync,
  handleError: ptnStError.handleError || handleError,
  
  // 数据库工具
  db: ptnStDb.db || {},
  query: ptnStDb.query || (async () => []),
  
  // 直接导出错误处理模块，便于直接引用
  ptnStError: ptnStError || { 
    catchAsync, 
    handleError,
    PartnerStatusError
  },
  
  // 直接导出数据库模块，便于直接引用
  ptnStDb: ptnStDb || {
    query: async () => [],
    connect: async () => ({})
  }
}; 