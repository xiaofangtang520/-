/**
 * 管理员邀请模块错误类定义文件
 * 
 * 提供以下错误类型：
 * - AdmInvError: 管理员邀请错误基类
 * - AdmInvNotFoundError: 邀请未找到错误
 * - AdmInvValidationError: 邀请验证错误
 * - AdmInvPermissionError: 邀请权限错误
 * - AdmInvLimitError: 邀请限制错误
 */

'use strict';

/**
 * 管理员邀请错误基类
 */
class AdmInvError extends Error {
  /**
   * 创建管理员邀请错误实例
   * @param {string} message - 错误消息
   * @param {number} statusCode - HTTP状态码，默认400
   * @param {Object} details - 错误详情
   */
  constructor(message = '管理员邀请处理过程中发生错误', statusCode = 400, details = {}) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 邀请未找到错误
 */
class AdmInvNotFoundError extends AdmInvError {
  /**
   * 创建邀请未找到错误实例
   * @param {string} message - 错误消息
   */
  constructor(message = '请求的邀请不存在') {
    super(message, 404);
  }
}

/**
 * 邀请验证错误
 */
class AdmInvValidationError extends AdmInvError {
  /**
   * 创建邀请验证错误实例
   * @param {string} message - 错误消息
   * @param {Object} details - 详细错误信息
   */
  constructor(message = '邀请数据验证失败', details = {}) {
    super(message, 400, details);
  }
}

/**
 * 邀请权限错误
 */
class AdmInvPermissionError extends AdmInvError {
  /**
   * 创建邀请权限错误实例
   * @param {string} message - 错误消息
   */
  constructor(message = '没有权限执行此邀请操作') {
    super(message, 403);
  }
}

/**
 * 邀请限制错误
 */
class AdmInvLimitError extends AdmInvError {
  /**
   * 创建邀请限制错误实例
   * @param {string} message - 错误消息
   * @param {Object} details - 错误详情
   */
  constructor(message = '已达到邀请限制', details = {}) {
    super(message, 429, details);
  }
}

/**
 * 通用异步错误捕获函数
 * 包装控制器函数，统一处理异步错误
 */
const catchAsync = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

/**
 * 异步函数错误捕获包装器
 * 简化异步路由处理器的错误处理
 * @param {Function} fn - 异步函数
 */
const catchAdmInvAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

module.exports = {
  AdmInvError,
  AdmInvNotFoundError,
  AdmInvValidationError,
  AdmInvPermissionError,
  AdmInvLimitError,
  catchAdmInvAsync,
  catchAsync
}; 