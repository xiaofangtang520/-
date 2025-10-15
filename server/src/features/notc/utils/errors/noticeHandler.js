/**
 * 通知模块错误处理工具
 * 
 * 提供以下功能：
 * - 错误处理中间件
 * - 异步函数错误捕获
 * - 错误创建辅助函数
 */

'use strict';

const notcErrors = require('./notcErrors');
const { 
  NoticeError,
  NoticeNotFoundError,
  NoticeValidationError,
  NoticeSendError,
  NoticePermissionError
} = require('./notcErrors');

/**
 * 创建自定义通知错误
 * 
 * @param {string} message - 错误消息
 * @param {number} statusCode - HTTP状态码
 * @param {Object} details - 错误详情
 * @returns {NoticeError} - 通知错误实例
 */
const createNoticeError = (message, statusCode = 400, details = {}) => {
  return new NoticeError(message, statusCode, details);
};

/**
 * 通知模块错误处理中间件
 * 处理所有通知相关错误并返回统一格式的响应
 */
const errorHandler = (err, req, res, next) => {
  // 记录错误
  console.error(`[Notice Error] ${err.message}`, err.stack);
  
  // 已发送响应，不再处理
  if (res.headersSent) {
    return next(err);
  }

  // 如果是通知错误类的实例
  if (err instanceof NoticeError) {
    // 使用自定义错误的状态码和消息
    const statusCode = err.statusCode || 400;
    const response = {
      status: 'error',
      message: err.message,
    };

    // 添加额外信息（如果存在）
    if (err.details) {
      response.details = err.details;
    }

    return res.status(statusCode).json(response);
  }

  // 验证错误处理
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      status: 'error',
      message: '通知数据验证失败',
      details: err.details || err.message
    });
  }

  // 开发环境错误处理
  if (process.env.NODE_ENV === 'development') {
    res.status(err.statusCode || 500).json({
      status: 'error',
      error: err,
      message: err.message,
      stack: err.stack,
      module: 'notice'
    });
  } 
  // 生产环境错误处理
  else {
    // 通用服务器错误
    res.status(500).json({
      status: 'error',
      message: '通知服务暂时不可用',
      module: 'notice'
    });
  }
};

/**
 * 异步函数错误捕获包装器
 * 简化异步路由处理器的错误处理
 * @param {Function} fn - 异步函数
 */
const catchAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

// 为了与现有代码兼容，导出通知特定名称
const handleNoticeErrors = errorHandler;
const catchNoticeAsync = catchAsync;

module.exports = {
  createNoticeError,
  errorHandler,
  catchAsync,
  handleNoticeErrors,
  catchNoticeAsync
}; 