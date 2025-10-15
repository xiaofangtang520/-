/**
 * 管理员合作伙伴申请模块错误处理工具
 * 包含自定义错误类、错误处理中间件等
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
 * 开发环境错误响应处理
 * @param {Error} err - 错误对象
 * @param {Object} res - Express响应对象
 */
const sendErrorDev = (err, res) => {
  console.error('开发环境错误:', err);
  
  res.status(err.statusCode).json({
    success: false,
    status: err.status,
    error: err,
    message: err.message,
    stack: err.stack
  });
};

/**
 * 生产环境错误响应处理
 * @param {Error} err - 错误对象
 * @param {Object} res - Express响应对象
 */
const sendErrorProd = (err, res) => {
  // 可操作的、可信的错误: 发送给客户端
  if (err.isOperational) {
    res.status(err.statusCode).json({
      success: false,
      status: err.status,
      message: err.message
    });
  } else {
    // 编程错误或未知错误: 不泄露错误详情
    console.error('错误:', err);
    
    res.status(500).json({
      success: false,
      status: 'error',
      message: '服务器内部错误'
    });
  }
};

/**
 * 处理MongoDB无效ID错误
 */
const handleCastErrorDB = err => {
  const message = `无效的${err.path}: ${err.value}`;
  return new AppError(message, 400);
};

/**
 * 处理MongoDB重复字段错误
 */
const handleDuplicateFieldsDB = err => {
  const value = err.errmsg.match(/(["'])(\\?.)*?\1/)[0];
  const message = `字段值: ${value} 已存在。请使用另一个值！`;
  return new AppError(message, 400);
};

/**
 * 处理MongoDB验证错误
 */
const handleValidationErrorDB = err => {
  const errors = Object.values(err.errors).map(el => el.message);
  const message = `无效输入数据。${errors.join('. ')}`;
  return new AppError(message, 400);
};

/**
 * 全局错误处理中间件
 */
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(err, res);
  } else {
    let error = { ...err };
    error.message = err.message;
    
    if (error.name === 'CastError') error = handleCastErrorDB(error);
    if (error.code === 11000) error = handleDuplicateFieldsDB(error);
    if (error.name === 'ValidationError') error = handleValidationErrorDB(error);
    if (error.name === 'JsonWebTokenError') error = new AppError('无效的令牌，请重新登录', 401);
    if (error.name === 'TokenExpiredError') error = new AppError('令牌已过期，请重新登录', 401);
    
    sendErrorProd(error, res);
  }
};

module.exports = {
  AppError,
  catchAsync,
  errorHandler
}; 