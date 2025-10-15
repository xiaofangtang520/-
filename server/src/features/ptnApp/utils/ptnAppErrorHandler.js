/**
 * 合作伙伴申请模块错误处理类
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
    this.module = 'partner-application'; // 标识来自哪个模块的错误
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 合作伙伴申请模块错误处理中间件
 */
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // 如果不是本模块的错误，传递给下一个错误处理器
  if (err.module && err.module !== 'partner-application') {
    return next(err);
  }

  // 开发环境错误处理
  if (process.env.NODE_ENV === 'development') {
    res.status(err.statusCode).json({
      status: err.status,
      error: err,
      message: err.message,
      stack: err.stack,
      module: 'partner-application'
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
        module: 'partner-application'
      });
    } 
    // 编程错误，不泄露细节
    else {
      console.error('【合作伙伴申请模块】错误 💥', err);
      res.status(500).json({
        status: 'error',
        message: '合作伙伴申请服务暂时不可用',
        module: 'partner-application'
      });
    }
  }
};

/**
 * 异步错误处理包装器
 */
const catchAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

module.exports = {
  AppError,
  errorHandler,
  catchAsync
}; 