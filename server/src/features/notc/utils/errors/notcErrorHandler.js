const { NoticeNotFoundError, NoticeValidationError, NoticePermissionError } = require('./notcErrors');

/**
 * 通知模块专用错误处理中间件
 */
const handleNoticeErrors = (err, req, res, next) => {
  // 只处理通知相关错误
  if (err instanceof NoticeNotFoundError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message
    });
  }
  
  if (err instanceof NoticePermissionError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message
    });
  }
  
  if (err instanceof NoticeValidationError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      field: err.field
    });
  }
  
  // 其他错误交给通用错误处理
  next(err);
};

/**
 * 错误安全捕获高阶函数
 * 特别针对通知模块的错误处理
 */
const catchNoticeAsync = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch((err) => {
      // 如果是通知特定错误，记录日志但返回友好的消息
      if (
        err instanceof NoticeNotFoundError ||
        err instanceof NoticePermissionError ||
        err instanceof NoticeValidationError
      ) {
        console.error(`【通知错误】${err.name}: ${err.message}`);
        
        // 按照通知模块的错误格式返回
        return res.status(err.statusCode || 500).json({
          success: false,
          message: err.message || '通知系统错误',
          field: err.field
        });
      }
      
      // 其他错误交给通用错误处理
      next(err);
    });
  };
};

/**
 * 应用错误类
 */
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 通用异步错误捕获
 */
const catchAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

module.exports = { 
  handleNoticeErrors,
  catchNoticeAsync,
  AppError,
  catchAsync
}; 