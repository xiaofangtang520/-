/**
 * 登录错误处理中间件
 * 
 * 负责捕获并统一处理各种登录相关错误，包括：
 * - 无效凭证错误（用户名或密码不正确）
 * - 账户锁定/禁用错误
 * - 验证码错误
 * - 登录参数错误
 * - 登录频率限制错误
 * - 令牌相关错误
 * - 多因素认证错误
 */

/**
 * 错误处理中间件 - 功能说明：
 * 
 * 1. 核心功能：
 *    - 统一处理登录相关错误
 *    - 错误分类与转换
 *    - 错误响应格式化
 * 
 * 2. 错误类型：
 *    - 认证错误：凭证无效、账户锁定等
 *    - 授权错误：权限不足、角色无效等
 *    - 参数错误：请求参数无效
 *    - 限制错误：请求频率超限
 * 
 * 3. 处理流程：
 *    - 错误捕获与识别
 *    - 错误信息格式化
 *    - 错误日志记录
 *    - 错误响应返回
 * 
 * 4. 安全特性：
 *    - 敏感信息过滤
 *    - 统一错误格式
 *    - 生产环境保护
 */

const {
  LoginError,
  InvalidCredentialsError,
  AccountLockedError,
  AccountDisabledError,
  InvalidVerificationCodeError,
  InvalidLoginParamsError,
  LoginRateLimitError,
  TokenError,
  TokenExpiredError,
  UnauthorizedError,
  MfaRequiredError,
  AuthenticationParamError
} = require('../utils/loginError');
const { logToFile } = require('../models/loginUserModel');
const logger = require('../utils/loginLogger').forModule('ERROR_HANDLER');

/**
 * 处理登录错误的中间件函数
 * 
 * @param {Error} err - 捕获的错误对象
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - Express下一个中间件函数
 */
const handleLoginErrors = (err, req, res, next) => {
  logger.error('登录错误:', err);

  // 根据错误类型返回不同的响应
  switch (err.name) {
    case 'ValidationError':
      return res.status(400).json({
        success: false,
        message: '请求参数验证失败',
        errors: err.errors
      });

    case 'AuthenticationError':
      return res.status(401).json({
        success: false,
        message: '认证失败',
        error: err.message
      });

    case 'TokenExpiredError':
      return res.status(401).json({
        success: false,
        message: '令牌已过期',
        error: err.message
      });

    case 'JsonWebTokenError':
      return res.status(401).json({
        success: false,
        message: '无效的令牌',
        error: err.message
      });

    case 'RateLimitError':
      return res.status(429).json({
        success: false,
        message: '请求过于频繁',
        error: err.message
      });

    default:
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
      });
  }
};

/**
 * 异步路由处理器包装函数
 * 用于包装异步路由处理器，确保捕获任何异步异常并传递给错误处理中间件
 * 
 * @param {Function} fn - 异步路由处理函数
 * @returns {Function} Express中间件函数
 */
const catchLoginAsync = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = {
  handleLoginErrors,
  catchLoginAsync
}; 