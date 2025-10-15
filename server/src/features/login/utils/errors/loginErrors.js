/**
 * 登录错误类模块 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 定义登录和认证过程中的专用错误类型
 *    - 提供统一的错误处理机制
 *    - 确保前端收到一致的错误响应格式
 * 
 * 2. 错误类层次结构:
 *    - LoginError: 所有登录错误的基类
 *      ├── InvalidCredentialsError: 用户名或密码错误
 *      ├── AccountLockedError: 账户被临时锁定
 *      ├── AccountDisabledError: 账户被管理员禁用
 *      ├── InvalidVerificationCodeError: 验证码无效
 *      ├── InvalidLoginParamsError: 登录参数缺失或无效
 *      ├── LoginRateLimitError: 登录尝试过于频繁
 *      ├── TokenError: 令牌相关错误的基类
 *      │   └── TokenExpiredError: 令牌已过期
 *      ├── UnauthorizedError: 无权访问资源
 *      ├── MfaRequiredError: 需要多因素认证
 *      └── AuthenticationParamError: 认证参数无效
 *      ├── AuthorizationError: 授权错误
 *      ├── AuthenticationError: 认证错误
 *      ├── ValidationError: 验证错误
 *      ├── DatabaseError: 数据库错误
 *      ├── SessionError: 会话错误
 *      ├── PasswordError: 密码错误
 *      └── RateLimitError: 速率限制错误
 * 
 * 3. 设计特点:
 *    - 每个错误类都有适当的HTTP状态码
 *    - 支持错误详情和额外数据传递
 *    - 特殊状态处理(如MFA需要使用202状态码)
 *    - 堆栈跟踪捕获便于调试
 */

'use strict';

/**
 * 登录错误基类
 * 所有登录相关错误的基础类
 */
class LoginError extends Error {
  /**
   * 创建登录错误实例
   * @param {string} message - 错误消息
   * @param {number} statusCode - HTTP状态码，默认400
   * @param {Object} details - 错误详情
   */
  constructor(message = '登录过程中发生错误', statusCode = 400, details = {}) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 无效凭证错误
 * 当用户提供的用户名或密码不正确时抛出
 */
class InvalidCredentialsError extends LoginError {
  /**
   * 创建无效凭证错误实例
   * @param {string} message - 错误消息
   */
  constructor(message = '用户名或密码不正确') {
    super(message, 401);
  }
}

/**
 * 账户锁定错误
 * 当用户账户因多次登录失败而被临时锁定时抛出
 */
class AccountLockedError extends LoginError {
  /**
   * 创建账户锁定错误实例
   * @param {string} message - 错误消息
   * @param {number} lockDuration - 账户锁定持续时间（秒）
   */
  constructor(message = '账户已被临时锁定，请稍后再试', lockDuration = null) {
    super(message, 403, { lockDuration });
  }
}

/**
 * 账户禁用错误
 * 当用户账户被管理员禁用时抛出
 */
class AccountDisabledError extends LoginError {
  /**
   * 创建账户禁用错误实例
   * @param {string} message - 错误消息
   */
  constructor(message = '账户已被禁用，请联系管理员') {
    super(message, 403);
  }
}

/**
 * 无效验证码错误
 * 当用户提供的验证码不正确或已过期时抛出
 */
class InvalidVerificationCodeError extends LoginError {
  /**
   * 创建无效验证码错误实例
   * @param {string} message - 错误消息
   */
  constructor(message = '验证码无效或已过期') {
    super(message, 400);
  }
}

/**
 * 无效登录参数错误
 * 当登录请求缺少必要参数或参数格式不正确时抛出
 */
class InvalidLoginParamsError extends LoginError {
  /**
   * 创建无效登录参数错误实例
   * @param {string} message - 错误消息
   * @param {Object} details - 详细错误信息
   */
  constructor(message = '登录参数无效', details = {}) {
    super(message, 400, details);
  }
}

/**
 * 登录频率限制错误
 * 当用户在短时间内进行过多登录尝试时抛出
 */
class LoginRateLimitError extends LoginError {
  /**
   * 创建登录频率限制错误实例
   * @param {string} message - 错误消息
   * @param {number} retryAfter - 可以重试的时间（秒）
   */
  constructor(message = '登录尝试次数过多，请稍后再试', retryAfter = null) {
    super(message, 429, { retryAfter });
  }
}

/**
 * 令牌错误
 * 所有令牌相关错误的基础类
 */
class TokenError extends LoginError {
  /**
   * 创建令牌错误实例
   * @param {string} message - 错误消息
   * @param {number} statusCode - HTTP状态码
   * @param {Object} details - 错误详情
   */
  constructor(message = '无效的认证令牌', statusCode = 401, details = {}) {
    super(message, statusCode, details);
    this.name = 'TokenError';
  }
}

/**
 * 令牌过期错误
 * 当用户的认证令牌已过期时抛出
 */
class TokenExpiredError extends TokenError {
  /**
   * 创建令牌过期错误实例
   * @param {string} message - 错误消息
   */
  constructor(message = '认证令牌已过期，请重新登录') {
    super(message, 401, { expired: true });
    this.name = 'TokenExpiredError';
  }
}

/**
 * 未授权错误
 * 当用户尝试访问无权限的资源时抛出
 */
class UnauthorizedError extends LoginError {
  /**
   * 创建未授权错误实例
   * @param {string} message - 错误消息
   */
  constructor(message = '无权访问此资源') {
    super(message, 403);
    this.name = 'UnauthorizedError';
  }
}

/**
 * 多因素认证需要错误
 * 当登录过程需要继续进行多因素认证时抛出
 */
class MfaRequiredError extends LoginError {
  /**
   * 创建多因素认证需要错误实例
   * @param {string} message - 错误消息
   * @param {string} tempToken - 临时认证令牌，用于多因素认证流程
   */
  constructor(message = '需要多因素认证', tempToken = null) {
    super(message, 202, { tempToken }); // 使用202表示需要继续操作
    this.name = 'MfaRequiredError';
  }
}

/**
 * 认证参数错误
 * 当认证过程中提供的参数不正确时抛出
 */
class AuthenticationParamError extends LoginError {
  /**
   * 创建认证参数错误实例
   * @param {string} message - 错误消息
   */
  constructor(message = '认证参数无效') {
    super(message, 400);
    this.name = 'AuthenticationParamError';
  }
}

/**
 * 授权错误
 * 用于表示用户没有权限执行特定操作
 */
class AuthorizationError extends LoginError {
  /**
   * 创建授权错误实例
   * @param {string} message - 错误消息
   * @param {number} statusCode - HTTP状态码
   * @param {Object} details - 错误详情
   */
  constructor(message = '没有权限执行此操作', statusCode = 403, details = {}) {
    super(message, statusCode, details);
    this.name = 'AuthorizationError';
  }
}

/**
 * 认证错误
 * 用于表示用户认证失败
 */
class AuthenticationError extends LoginError {
  /**
   * 创建认证错误实例
   * @param {string} message - 错误消息
   * @param {number} statusCode - HTTP状态码
   * @param {Object} details - 错误详情
   */
  constructor(message = '认证失败', statusCode = 401, details = {}) {
    super(message, statusCode, details);
    this.name = 'AuthenticationError';
  }
}

/**
 * 验证错误
 * 用于表示输入数据验证失败
 */
class ValidationError extends LoginError {
  /**
   * 创建验证错误实例
   * @param {string} message - 错误消息
   * @param {Object} details - 错误详情
   */
  constructor(message = '数据验证失败', details = {}) {
    super(message, 400, details);
    this.name = 'ValidationError';
  }
}

/**
 * 数据库错误
 * 用于表示与数据库操作相关的错误
 */
class DatabaseError extends LoginError {
  /**
   * 创建数据库错误实例
   * @param {string} message - 错误消息
   * @param {number} statusCode - HTTP状态码
   * @param {Object} details - 错误详情
   */
  constructor(message = '数据库操作失败', statusCode = 500, details = {}) {
    super(message, statusCode, details);
    this.name = 'DatabaseError';
  }
}

/**
 * 会话错误
 * 用于表示与用户会话相关的错误
 */
class SessionError extends LoginError {
  /**
   * 创建会话错误实例
   * @param {string} message - 错误消息
   * @param {number} statusCode - HTTP状态码
   * @param {Object} details - 错误详情
   */
  constructor(message = '会话错误', statusCode = 401, details = {}) {
    super(message, statusCode, details);
    this.name = 'SessionError';
  }
}

/**
 * 密码错误
 * 用于表示与密码相关的错误
 */
class PasswordError extends LoginError {
  /**
   * 创建密码错误实例
   * @param {string} message - 错误消息
   * @param {number} statusCode - HTTP状态码
   * @param {Object} details - 错误详情
   */
  constructor(message = '密码错误', statusCode = 400, details = {}) {
    super(message, statusCode, details);
    this.name = 'PasswordError';
  }
}

/**
 * 速率限制错误
 * 用于表示请求频率超过限制
 */
class RateLimitError extends LoginError {
  /**
   * 创建速率限制错误实例
   * @param {string} message - 错误消息
   * @param {number} statusCode - HTTP状态码
   * @param {Object} details - 错误详情
   */
  constructor(message = '请求频率过高', statusCode = 429, details = {}) {
    super(message, statusCode, details);
    this.name = 'RateLimitError';
  }
}

module.exports = {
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
  AuthenticationParamError,
  AuthorizationError,
  AuthenticationError,
  ValidationError,
  DatabaseError,
  SessionError,
  PasswordError,
  RateLimitError
}; 