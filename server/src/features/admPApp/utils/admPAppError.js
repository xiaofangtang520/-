/**
 * 管理员合作伙伴应用模块错误类定义文件
 * 
 * 提供以下错误类型：
 * - AdmPAppError: 管理员合作伙伴应用错误基类
 * - AdmPAppNotFoundError: 应用未找到错误
 * - AdmPAppValidationError: 应用验证错误
 * - AdmPAppPermissionError: 应用权限错误
 * - AdmPAppProcessError: 应用处理错误
 */

'use strict';

/**
 * 管理员合作伙伴应用错误基类
 */
class AdmPAppError extends Error {
  /**
   * 创建管理员合作伙伴应用错误实例
   * @param {string} message - 错误消息
   * @param {number} statusCode - HTTP状态码，默认400
   * @param {Object} details - 错误详情
   */
  constructor(message = '管理员合作伙伴应用处理过程中发生错误', statusCode = 400, details = {}) {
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
class AdmPAppNotFoundError extends AdmPAppError {
  /**
   * 创建应用未找到错误实例
   * @param {string} message - 错误消息
   */
  constructor(message = '请求的合作伙伴应用不存在') {
    super(message, 404);
  }
}

/**
 * 应用验证错误
 */
class AdmPAppValidationError extends AdmPAppError {
  /**
   * 创建应用验证错误实例
   * @param {string} message - 错误消息
   * @param {Object} details - 详细错误信息
   */
  constructor(message = '合作伙伴应用数据验证失败', details = {}) {
    super(message, 400, details);
  }
}

/**
 * 应用权限错误
 */
class AdmPAppPermissionError extends AdmPAppError {
  /**
   * 创建应用权限错误实例
   * @param {string} message - 错误消息
   */
  constructor(message = '没有权限执行此合作伙伴应用操作') {
    super(message, 403);
  }
}

/**
 * 应用处理错误
 */
class AdmPAppProcessError extends AdmPAppError {
  /**
   * 创建应用处理错误实例
   * @param {string} message - 错误消息
   * @param {Object} details - 错误详情
   */
  constructor(message = '合作伙伴应用处理失败', details = {}) {
    super(message, 500, details);
  }
}

/**
 * 异步函数错误捕获包装器
 * 简化异步路由处理器的错误处理
 * @param {Function} fn - 异步函数
 */
const catchAdmPAppAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

module.exports = {
  AdmPAppError,
  AdmPAppNotFoundError,
  AdmPAppValidationError,
  AdmPAppPermissionError,
  AdmPAppProcessError,
  catchAdmPAppAsync
};