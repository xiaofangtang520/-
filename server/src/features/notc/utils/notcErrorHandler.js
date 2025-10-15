/**
 * 通知模块错误处理工具
 * 提供错误捕获和处理功能
 */

/**
 * 通知模块异步错误捕获函数
 * 包装控制器函数，统一处理异步错误
 * @param {Function} fn 需要包装的异步函数
 * @returns {Function} 包装后的函数
 */
const catchNoticeAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

/**
 * 通用异步错误捕获函数
 * 保留原有的catchAsync作为备选方案
 * @param {Function} fn 需要包装的异步函数
 * @returns {Function} 包装后的函数
 */
const catchAsync = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * 应用错误类
 * 用于创建带有状态码的应用错误
 */
class AppError extends Error {
  /**
   * 创建自定义错误
   * @param {string} message - 错误消息
   * @param {number} statusCode - HTTP状态码
   * @param {string} field - 相关字段名（可选）
   */
  constructor(message, statusCode, field = null) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.field = field;
    this.isOperational = true;
    this.module = 'notices'; // 标识来自哪个模块的错误
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 通知模块错误处理中间件
 */
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // 如果不是通知模块的错误，传递给下一个错误处理器
  if (err.module && err.module !== 'notices') {
    return next(err);
  }

  // 开发环境错误处理
  if (process.env.NODE_ENV === 'development') {
    res.status(err.statusCode).json({
      status: err.status,
      error: err,
      message: err.message,
      stack: err.stack,
      module: 'notices'
    });
  } 
  // 生产环境错误处理
  else {
    // 操作型错误，发送给客户端
    if (err.isOperational) {
      res.status(err.statusCode).json({
        status: err.status,
        message: err.message,
        field: err.field,
        module: 'notices'
      });
    } 
    // 编程错误，不泄露细节
    else {
      console.error('【通知模块】错误 💥', err);
      res.status(500).json({
        status: 'error',
        message: '通知服务暂时不可用',
        module: 'notices'
      });
    }
  }
};

/**
 * 通知路由错误处理中间件
 * 用于路由级别的错误处理
 */
const handleNoticeErrors = (err, req, res, next) => {
  // 如果是NoticeNotFoundError，返回404响应
  if (err && err.name === 'NoticeNotFoundError') {
    return res.status(404).json({
      success: false,
      message: err.message || '通知不存在'
    });
  }
  
  // 传递给通用错误处理器
  next(err);
};

module.exports = {
  catchNoticeAsync,
  catchAsync,
  AppError,
  errorHandler,
  handleNoticeErrors
}; 