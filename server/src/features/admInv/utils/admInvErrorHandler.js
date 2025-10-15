/**
 * 管理员邀请模块错误处理工具
 */

/**
 * 应用程序错误类，用于创建操作错误
 * 区分操作错误和编程错误
 */
class AppError extends Error {
  /**
   * 创建自定义错误
   * @param {string} message - 错误消息
   * @param {number} statusCode - HTTP状态码
   */
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true; // 标记为可操作错误，区别于编程错误
    this.module = 'admin-invitations';

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 异步函数包装器，用于捕获异步路由处理器中的错误
 * @param {Function} fn - 异步路由处理函数
 * @returns {Function} - 包装后的异步函数
 */
const catchAsync = fn => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

/**
 * 全局错误处理中间件
 */
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // 如果已经处理过或不是本模块的错误，则传递给下一个错误处理器
  if (err.handled || (err.module && err.module !== 'admin-invitations')) {
    return next(err);
  }

  // 标记为已处理
  err.handled = true;
  err.module = 'admin-invitations';

  // 生产环境下简化错误信息
  if (process.env.NODE_ENV === 'production') {
    // 可操作的、可信的错误: 发送给客户端
    if (err.isOperational) {
      return res.status(err.statusCode).json({
        success: false,
        status: err.status,
        message: err.message,
        module: 'admin-invitations'
      });
    } 
    
    // 编程错误或未知错误: 不泄露错误详情
    console.error('管理员邀请模块错误:', err);
    
    // 传递给下一个处理器
    return next(err);
  }

  // 开发环境下提供详细错误信息
  console.error('开发环境管理员邀请模块错误:', err);
  
  // 传递给下一个处理器，保持统一处理逻辑
  next(err);
};

module.exports = {
  AppError,
  catchAsync,
  errorHandler
}; 