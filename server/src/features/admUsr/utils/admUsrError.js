/**
 * 管理员用户模块错误类定义文件
 * 
 * 提供以下错误类型：
 * - AdmUsrError: 管理员用户错误基类
 * - AdmUsrNotFoundError: 用户未找到错误
 * - AdmUsrValidationError: 用户验证错误
 * - AdmUsrPermissionError: 用户权限错误
 * - AdmUsrOperationError: 用户操作错误
 */

'use strict';

/**
 * 管理员用户错误基类
 */
class AdmUsrError extends Error {
  /**
   * 创建管理员用户错误实例
   * @param {string} message - 错误消息
   * @param {number} statusCode - HTTP状态码，默认400
   * @param {Object} details - 错误详情
   */
  constructor(message = '管理员用户处理过程中发生错误', statusCode = 400, details = {}) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 用户未找到错误
 */
class AdmUsrNotFoundError extends AdmUsrError {
  /**
   * 创建用户未找到错误实例
   * @param {string} message - 错误消息
   */
  constructor(message = '请求的用户不存在') {
    super(message, 404);
  }
}

/**
 * 用户验证错误
 */
class AdmUsrValidationError extends AdmUsrError {
  /**
   * 创建用户验证错误实例
   * @param {string} message - 错误消息
   * @param {Object} details - 详细错误信息
   */
  constructor(message = '用户数据验证失败', details = {}) {
    super(message, 400, details);
  }
}

/**
 * 用户权限错误
 */
class AdmUsrPermissionError extends AdmUsrError {
  /**
   * 创建用户权限错误实例
   * @param {string} message - 错误消息
   */
  constructor(message = '没有权限执行此用户操作') {
    super(message, 403);
  }
}

/**
 * 用户操作错误
 */
class AdmUsrOperationError extends AdmUsrError {
  /**
   * 创建用户操作错误实例
   * @param {string} message - 错误消息
   * @param {Object} details - 错误详情
   */
  constructor(message = '用户操作失败', details = {}) {
    super(message, 400, details);
  }
}

/**
 * 异步函数错误捕获包装器
 * 简化异步路由处理器的错误处理
 * @param {Function} fn - 异步函数
 */
const catchAdmUsrAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

module.exports = {
  AdmUsrError,
  AdmUsrNotFoundError,
  AdmUsrValidationError,
  AdmUsrPermissionError,
  AdmUsrOperationError,
  catchAdmUsrAsync
}; 