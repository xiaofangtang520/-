/**
 * 合作伙伴应用模块错误类定义文件
 * 
 * 提供以下错误类型：
 * - PtnAppError: 合作伙伴应用错误基类
 * - PtnAppNotFoundError: 应用未找到错误
 * - PtnAppValidationError: 应用验证错误
 * - PtnAppPermissionError: 应用权限错误
 * - PtnAppLimitError: 应用限制错误
 */

'use strict';

/**
 * 合作伙伴应用错误基类
 */
class PtnAppError extends Error {
  /**
   * 创建合作伙伴应用错误实例
   * @param {string} message - 错误消息
   * @param {number} statusCode - HTTP状态码，默认400
   * @param {Object} details - 错误详情
   */
  constructor(message = '合作伙伴应用处理过程中发生错误', statusCode = 400, details = {}) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 应用未找到错误
 */
class PtnAppNotFoundError extends PtnAppError {
  /**
   * 创建应用未找到错误实例
   * @param {string} message - 错误消息
   */
  constructor(message = '请求的应用不存在') {
    super(message, 404);
  }
}

/**
 * 应用验证错误
 */
class PtnAppValidationError extends PtnAppError {
  /**
   * 创建应用验证错误实例
   * @param {string} message - 错误消息
   * @param {Object} details - 详细错误信息
   */
  constructor(message = '应用数据验证失败', details = {}) {
    super(message, 400, details);
  }
}

/**
 * 应用权限错误
 */
class PtnAppPermissionError extends PtnAppError {
  /**
   * 创建应用权限错误实例
   * @param {string} message - 错误消息
   */
  constructor(message = '没有权限执行此应用操作') {
    super(message, 403);
  }
}

/**
 * 应用限制错误
 */
class PtnAppLimitError extends PtnAppError {
  /**
   * 创建应用限制错误实例
   * @param {string} message - 错误消息
   * @param {Object} details - 错误详情
   */
  constructor(message = '已达到应用限制', details = {}) {
    super(message, 429, details);
  }
}

/**
 * 异步错误捕获函数
 * 包装控制器函数，统一处理异步错误
 */
const catchPtnAppAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

module.exports = {
  PtnAppError,
  PtnAppNotFoundError,
  PtnAppValidationError,
  PtnAppPermissionError,
  PtnAppLimitError,
  catchPtnAppAsync
}; 