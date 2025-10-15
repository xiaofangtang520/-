/**
 * 登录错误类定义
 */

class LoginError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = 'LoginError';
    this.statusCode = statusCode;
  }
}

class AuthenticationError extends LoginError {
  constructor(message) {
    super(message, 401);
    this.name = 'AuthenticationError';
  }
}

class TokenError extends LoginError {
  constructor(message) {
    super(message, 401);
    this.name = 'TokenError';
  }
}

class TokenExpiredError extends TokenError {
  constructor() {
    super('令牌已过期');
    this.name = 'TokenExpiredError';
  }
}

class RateLimitError extends LoginError {
  constructor(message) {
    super(message, 429);
    this.name = 'RateLimitError';
  }
}

class ValidationError extends LoginError {
  constructor(message, errors) {
    super(message, 400);
    this.name = 'ValidationError';
    this.errors = errors;
  }
}

// 凭证无效错误
class InvalidCredentialsError extends Error {
  constructor(message = '用户名或密码错误') {
    super(message);
    this.name = 'InvalidCredentialsError';
    this.statusCode = 401;
    this.isOperational = true;
  }
}

// 令牌无效错误
class InvalidTokenError extends Error {
  constructor(message = '无效的登录凭证') {
    super(message);
    this.name = 'InvalidTokenError';
    this.statusCode = 401;
    this.isOperational = true;
  }
}

// 权限不足错误
class ForbiddenError extends Error {
  constructor(message = '没有权限执行此操作') {
    super(message);
    this.name = 'ForbiddenError';
    this.statusCode = 403;
    this.isOperational = true;
  }
}

/**
 * 异步错误捕获函数
 * 包装控制器函数，统一处理异步错误
 */
const catchLoginAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

module.exports = {
  LoginError,
  AuthenticationError,
  TokenError,
  TokenExpiredError,
  RateLimitError,
  ValidationError,
  InvalidCredentialsError,
  InvalidTokenError,
  ForbiddenError,
  catchLoginAsync
}; 