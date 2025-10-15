/**
 * 管理员合作伙伴模块错误类定义文件
 * 
 * 提供以下错误类型：
 * - AdmPtnError: 管理员合作伙伴错误基类
 * - AdmPtnNotFoundError: 合作伙伴未找到错误
 * - AdmPtnValidationError: 合作伙伴验证错误
 * - AdmPtnPermissionError: 合作伙伴权限错误
 * - AdmPtnOperationError: 合作伙伴操作错误
 */

'use strict';

/**
 * 管理员合作伙伴错误基类
 */
class AdmPtnError extends Error {
  /**
   * 创建管理员合作伙伴错误实例
   * @param {string} message - 错误消息
   * @param {number} statusCode - HTTP状态码，默认400
   * @param {Object} details - 错误详情
   */
  constructor(message = '管理员合作伙伴处理过程中发生错误', statusCode = 400, details = {}) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 合作伙伴未找到错误
 */
class AdmPtnNotFoundError extends AdmPtnError {
  /**
   * 创建合作伙伴未找到错误实例
   * @param {string} message - 错误消息
   */
  constructor(message = '请求的合作伙伴不存在') {
    super(message, 404);
  }
}

/**
 * 合作伙伴验证错误
 */
class AdmPtnValidationError extends AdmPtnError {
  /**
   * 创建合作伙伴验证错误实例
   * @param {string} message - 错误消息
   * @param {Object} details - 详细错误信息
   */
  constructor(message = '合作伙伴数据验证失败', details = {}) {
    super(message, 400, details);
  }
}

/**
 * 合作伙伴权限错误
 */
class AdmPtnPermissionError extends AdmPtnError {
  /**
   * 创建合作伙伴权限错误实例
   * @param {string} message - 错误消息
   */
  constructor(message = '没有权限执行此合作伙伴操作') {
    super(message, 403);
  }
}

/**
 * 合作伙伴操作错误
 */
class AdmPtnOperationError extends AdmPtnError {
  /**
   * 创建合作伙伴操作错误实例
   * @param {string} message - 错误消息
   * @param {Object} details - 错误详情
   */
  constructor(message = '合作伙伴操作失败', details = {}) {
    super(message, 400, details);
  }
}

/**
 * 异步函数错误捕获包装器
 * 简化异步路由处理器的错误处理
 * @param {Function} fn - 异步函数
 */
const catchAdmPtnAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

module.exports = {
  AdmPtnError,
  AdmPtnNotFoundError,
  AdmPtnValidationError,
  AdmPtnPermissionError,
  AdmPtnOperationError,
  catchAdmPtnAsync
}; 