/**
 * 注册错误类定义
 * 
 * 定义各种注册过程中可能发生的错误类型
 * 所有错误类都继承自基础的RegisterError类
 */

/**
 * 注册错误基类
 * 所有注册相关错误的基础类
 */
class RegisterError extends Error {
  /**
   * 创建注册错误实例
   * @param {string} message - 错误消息
   * @param {number} statusCode - HTTP状态码，默认400
   */
  constructor(message = '注册过程中发生错误', statusCode = 400) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * 用户名已存在错误
 * 当尝试注册的用户名已被使用时抛出
 */
class UsernameExistsError extends RegisterError {
  /**
   * 创建用户名已存在错误实例
   * @param {string} message - 错误消息
   */
  constructor(message = '用户名已存在') {
    super(message, 400);
  }
}

/**
 * 邮箱已存在错误
 * 当尝试注册的邮箱已被使用时抛出
 */
class EmailExistsError extends RegisterError {
  /**
   * 创建邮箱已存在错误实例
   * @param {string} message - 错误消息
   */
  constructor(message = '邮箱已被使用') {
    super(message, 400);
  }
}

/**
 * 无效邀请码错误
 * 当提供的邀请码无效或已过期时抛出
 */
class InvalidInvitationCodeError extends RegisterError {
  /**
   * 创建无效邀请码错误实例
   * @param {string} message - 错误消息
   */
  constructor(message = '无效的邀请码') {
    super(message, 400);
  }
}

/**
 * 密码强度不足错误
 * 当提供的密码不满足安全要求时抛出
 */
class WeakPasswordError extends RegisterError {
  /**
   * 创建密码强度不足错误实例
   * @param {string} message - 错误消息
   * @param {Object} requirements - 密码要求说明
   */
  constructor(message = '密码强度不足', requirements = null) {
    super(message, 400);
    this.requirements = requirements;
  }
}

/**
 * 注册参数错误
 * 当注册请求缺少必要参数或参数格式不正确时抛出
 */
class InvalidRegisterParamsError extends RegisterError {
  /**
   * 创建注册参数错误实例
   * @param {string} message - 错误消息
   * @param {Array} details - 详细错误信息
   */
  constructor(message = '注册参数无效', details = []) {
    super(message, 400);
    this.details = details;
  }
}

/**
 * 注册频率限制错误
 * 当用户在短时间内进行过多注册尝试时抛出
 */
class RegisterRateLimitError extends RegisterError {
  /**
   * 创建注册频率限制错误实例
   * @param {string} message - 错误消息
   * @param {number} retryAfter - 可以重试的时间（秒）
   */
  constructor(message = '注册尝试次数过多，请稍后再试', retryAfter = null) {
    super(message, 429);
    this.retryAfter = retryAfter;
  }
}

/**
 * 邮箱验证错误
 * 当邮箱验证过程中发生错误时抛出
 */
class EmailVerificationError extends RegisterError {
  /**
   * 创建邮箱验证错误实例
   * @param {string} message - 错误消息
   */
  constructor(message = '邮箱验证失败') {
    super(message, 400);
  }
}

/**
 * 注册关闭错误
 * 当系统不允许新用户注册时抛出
 */
class RegistrationClosedError extends RegisterError {
  /**
   * 创建注册关闭错误实例
   * @param {string} message - 错误消息
   */
  constructor(message = '系统当前不接受新用户注册') {
    super(message, 403);
  }
}

/**
 * 用户注册数据库错误
 * 当注册过程中数据库操作失败时抛出
 */
class RegisterDbError extends RegisterError {
  /**
   * 创建注册数据库错误实例
   * @param {string} message - 错误消息
   * @param {string} originalError - 原始错误信息
   */
  constructor(message = '注册过程中发生数据库错误', originalError = null) {
    super(message, 500);
    this.originalError = originalError;
  }
}

module.exports = {
  RegisterError,
  UsernameExistsError,
  EmailExistsError,
  InvalidInvitationCodeError,
  WeakPasswordError,
  InvalidRegisterParamsError,
  RegisterRateLimitError,
  EmailVerificationError,
  RegistrationClosedError,
  RegisterDbError
}; 