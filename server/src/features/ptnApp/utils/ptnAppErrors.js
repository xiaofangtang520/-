/**
 * 合作伙伴申请模块API错误类
 */
class ApiError extends Error {
  /**
   * 创建API错误
   * @param {number} statusCode - HTTP状态码
   * @param {string} message - 错误消息
   * @param {Object} errors - 详细错误信息（可选）
   */
  constructor(statusCode, message, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.name = 'ApiError';
    this.module = 'partner-application';
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = {
  ApiError
}; 