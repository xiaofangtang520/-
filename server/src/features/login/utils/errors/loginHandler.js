/**
 * 错误处理工具 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 定义登录模块专用的错误处理机制
 *    - 提供统一的错误响应格式
 *    - 简化异步错误捕获
 * 
 * 2. 核心组件:
 *    - AppError: 自定义错误类，包含状态码和字段信息
 *    - errorHandler: 错误处理中间件，根据环境返回适当的错误信息
 *    - catchAsync: 包装异步函数，简化错误处理
 * 
 * 3. 安全特性:
 *    - 区分操作型错误和编程错误
 *    - 生产环境中隐藏敏感错误细节
 *    - 保留错误堆栈用于开发调试
 * 
 * 4. 实现特点:
 *    - 模块化错误处理，使用module标识确保只处理本模块错误
 *    - 支持字段级错误标识
 *    - 开发和生产环境不同的错误处理策略
 */

'use strict';

const { 
  LoginError, 
  AuthorizationError,
  AuthenticationError
} = require('./loginErrors');

const logger = require('../../loginLogger').forModule('UTILS_ERROR_HANDLER');

/**
 * 登录模块错误处理工具函数
 * 
 * 提供以下功能：
 * - errorHandler: 错误处理中间件，根据环境返回适当的错误信息
 * - catchAsync: 包装异步函数，简化错误处理
 */

/**
 * 登录模块错误处理类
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
    this.module = 'login'; // 标识来自哪个模块的错误
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 创建自定义登录错误
 * 
 * @param {string} message - 错误消息
 * @param {number} statusCode - HTTP状态码
 * @param {Object} details - 错误详情
 * @returns {LoginError} - 登录错误实例
 */
const createLoginError = (message, statusCode = 400, details = {}) => {
  return new LoginError(message, statusCode, details);
};

/**
 * 创建授权错误
 * 
 * @param {string} message - 错误消息
 * @param {number} statusCode - HTTP状态码
 * @param {Object} details - 错误详情
 * @returns {AuthorizationError} - 授权错误实例
 */
const createAuthError = (message = '授权失败', statusCode = 403, details = {}) => {
  return new AuthorizationError(message, statusCode, details);
};

/**
 * 登录模块错误处理中间件
 * 处理所有登录相关错误并返回统一格式的响应
 */
const errorHandler = (err, req, res, next) => {
  // 记录错误
  logger.error(`[Login Error] ${err.message}`);
  logger.logError(err);
  
  // 已发送响应，不再处理
  if (res.headersSent) {
    return next(err);
  }

  // 如果不是登录模块的错误，传递给下一个错误处理器
  if (err.module && err.module !== 'login') {
    return next(err);
  }

  // 获取用户IP和用户名（如果有）
  const clientIp = req.ip || req.connection.remoteAddress;
  const username = req.body?.username || '未知用户';

  // 根据错误类型设置状态码和错误消息
  if (err instanceof LoginError) {
    // 使用自定义错误的状态码和消息
    const statusCode = err.statusCode || 400;
    const response = {
      status: 'error',
      message: err.message,
    };

    // 添加额外信息（如果存在）
    if (err.details) {
      response.details = err.details;
    }

    return res.status(statusCode).json(response);
  }

  // 验证错误处理
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      status: 'error',
      message: '输入验证失败',
      details: err.details || err.message
    });
  }

  // 处理JWT错误
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      status: 'error',
      message: '无效的令牌'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      status: 'error',
      message: '令牌已过期',
      expired: true
    });
  }

  // 开发环境错误处理
  if (process.env.NODE_ENV === 'development') {
    res.status(err.statusCode).json({
      status: err.status,
      error: err,
      message: err.message,
      stack: err.stack,
      module: 'login'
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
        module: 'login'
      });
    } 
    // 编程错误，不泄露细节
    else {
      console.error('【登录模块】错误 💥', err);
      res.status(500).json({
        status: 'error',
        message: '登录服务暂时不可用',
        module: 'login'
      });
    }
  }
};

/**
 * 异步函数错误捕获包装器
 * 简化异步路由处理器的错误处理
 * @param {Function} fn - 异步函数
 */
const catchAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

// 导出旧名称，保持兼容性
const handleLoginErrors = errorHandler;
const catchLoginAsync = catchAsync;

module.exports = {
  AppError,
  createLoginError,
  createAuthError,
  errorHandler,
  catchAsync,
  handleLoginErrors,
  catchLoginAsync
}; 