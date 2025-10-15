/**
 * 通知模块错误类型定义
 */

// 通知未找到错误
class NoticeNotFoundError extends Error {
  constructor(message = '通知不存在') {
    super(message);
    this.name = 'NoticeNotFoundError';
    this.statusCode = 404;
    this.isOperational = true;
  }
}

// 通知参数错误
class NoticeValidationError extends Error {
  constructor(message = '通知参数无效', field = null) {
    super(message);
    this.name = 'NoticeValidationError';
    this.statusCode = 400;
    this.field = field;
    this.isOperational = true;
  }
}

// 通知权限错误
class NoticePermissionError extends Error {
  constructor(message = '没有操作通知的权限') {
    super(message);
    this.name = 'NoticePermissionError';
    this.statusCode = 403;
    this.isOperational = true;
  }
}

module.exports = {
  NoticeNotFoundError,
  NoticeValidationError,
  NoticePermissionError
}; 