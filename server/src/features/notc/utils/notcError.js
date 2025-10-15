/**
 * 通知模块错误处理工具
 * 
 * 提供以下功能：
 * - 自定义错误类
 * - 异步错误捕获
 * - 错误处理中间件
 */

'use strict';

/**
 * 通知模块基础错误
 */
class NoticeError extends Error {
  constructor(message, statusCode = 400, details = {}) {
    super(message);
    this.name = 'NoticeError';
    this.statusCode = statusCode;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 通知未找到错误
 */
class NoticeNotFoundError extends NoticeError {
  constructor(message = '通知未找到', details = {}) {
    super(message, 404, details);
    this.name = 'NoticeNotFoundError';
  }
}

/**
 * 通知访问权限错误
 */
class NoticeAccessError extends NoticeError {
  constructor(message = '无权访问此通知', details = {}) {
    super(message, 403, details);
    this.name = 'NoticeAccessError';
  }
}

/**
 * 通知验证错误
 */
class NoticeValidationError extends NoticeError {
  constructor(message = '通知数据验证失败', details = {}) {
    super(message, 400, details);
    this.name = 'NoticeValidationError';
  }
}

/**
 * 通知服务错误
 */
class NoticeServiceError extends NoticeError {
  constructor(message = '通知服务错误', details = {}) {
    super(message, 500, details);
    this.name = 'NoticeServiceError';
  }
}

/**
 * 通用应用错误
 * 用于不特定于通知的一般错误
 */
class AppError extends Error {
  constructor(message, statusCode = 500, details = {}) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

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

/**
 * 专用于通知模块的异步函数错误捕获包装器
 * 与catchAsync完全相同，但专用于通知模块
 * @param {Function} fn - 异步函数
 */
const catchNoticeAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

/**
 * 通知错误处理中间件
 * 根据错误类型返回适当的HTTP响应
 */
const errorHandler = (err, req, res, next) => {
  // 记录错误
  console.error(`[Notice Error] ${err.message}`, err.stack);
  
  // 已发送响应，不再处理
  if (res.headersSent) {
    return next(err);
  }

  // 根据错误类型设置状态码和错误消息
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

  // 默认服务器错误
  const statusCode = err.statusCode || 500;
  const response = {
    status: 'error',
    message: process.env.NODE_ENV === 'production' 
      ? '服务器内部错误' 
      : err.message || '服务器内部错误'
  };

  // 在开发环境中包含堆栈跟踪
  if (process.env.NODE_ENV !== 'production') {
    response.stack = err.stack;
  }

  return res.status(statusCode).json(response);
};

module.exports = {
  NoticeError,
  NoticeNotFoundError,
  NoticeAccessError,
  NoticeValidationError,
  NoticeServiceError,
  AppError,
  catchAsync,
  catchNoticeAsync,
  errorHandler
}; 