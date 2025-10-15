/**
 * 注册错误处理中间件
 * 
 * 负责捕获并统一处理各种注册相关错误，包括：
 * - 用户名已存在
 * - 邮箱已存在
 * - 无效邀请码
 * - 密码强度不足
 * - 参数验证错误
 * - 频率限制错误
 */

const {
  UsernameExistsError,
  EmailExistsError,
  InvalidInvitationCodeError,
  PasswordStrengthError,
  RegisterValidationError,
  RegisterRateLimitError,
  EmailVerificationError,
  RegistrationClosedError,
  RegisterDbError,
  RegisterError
} = require('../utils/errors/registerErrors');

/**
 * 注册错误处理中间件
 * 
 * @param {Error} err - 错误对象
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - Express下一个中间件函数
 */
function registerErrorHandler(err, req, res, next) {
  // 如果已经发送了响应，跳过此中间件
  if (res.headersSent) {
    return next(err);
  }

  // 处理用户名已存在错误
  if (err instanceof UsernameExistsError) {
    return res.status(409).json({
      success: false,
      message: '该用户名已被注册',
      code: 'USERNAME_EXISTS',
      details: {
        field: 'username'
      }
    });
  }

  // 处理邮箱已存在错误
  if (err instanceof EmailExistsError) {
    return res.status(409).json({
      success: false,
      message: '该邮箱已被注册',
      code: 'EMAIL_EXISTS',
      details: {
        field: 'email'
      }
    });
  }

  // 处理无效邀请码错误
  if (err instanceof InvalidInvitationCodeError) {
    return res.status(400).json({
      success: false,
      message: '邀请码无效或已过期',
      code: 'INVALID_INVITATION_CODE',
      details: {
        field: 'invitationCode'
      }
    });
  }

  // 处理密码强度不足错误
  if (err instanceof PasswordStrengthError) {
    return res.status(400).json({
      success: false,
      message: err.message || '密码强度不足',
      code: 'PASSWORD_STRENGTH_ERROR',
      details: {
        field: 'password',
        requirements: err.requirements
      }
    });
  }

  // 处理注册验证错误
  if (err instanceof RegisterValidationError) {
    return res.status(400).json({
      success: false,
      message: err.message || '提供的注册信息无效',
      code: 'VALIDATION_ERROR',
      details: {
        field: err.field,
        error: err.details
      }
    });
  }

  // 处理注册频率限制错误
  if (err instanceof RegisterRateLimitError) {
    return res.status(429).json({
      success: false,
      message: err.message || '注册请求过于频繁',
      code: 'RATE_LIMIT_EXCEEDED',
      details: {
        retryAfter: err.retryAfter
      }
    });
  }

  // 处理邮箱验证错误
  if (err instanceof EmailVerificationError) {
    return res.status(400).json({
      success: false,
      message: err.message || '邮箱验证失败',
      code: 'EMAIL_VERIFICATION_ERROR'
    });
  }

  // 处理注册已关闭错误
  if (err instanceof RegistrationClosedError) {
    return res.status(403).json({
      success: false,
      message: err.message || '注册功能已暂时关闭',
      code: 'REGISTRATION_CLOSED'
    });
  }

  // 处理数据库错误
  if (err instanceof RegisterDbError) {
    return res.status(500).json({
      success: false,
      message: '服务器处理注册请求时发生错误',
      code: 'SERVER_ERROR'
    });
  }

  // 处理其他注册相关错误
  if (err instanceof RegisterError) {
    return res.status(400).json({
      success: false,
      message: err.message || '注册过程中出现错误',
      code: err.code || 'REGISTER_ERROR'
    });
  }

  // 处理未分类的错误
  return res.status(500).json({
    success: false,
    message: '服务器处理请求时发生错误',
    code: 'SERVER_ERROR'
  });
}

/**
 * 异步路由处理器包装函数
 * 用于包装异步路由处理器，确保捕获任何异步异常并传递给错误处理中间件
 * 
 * @param {Function} fn - 异步路由处理函数
 * @returns {Function} Express中间件函数
 */
const catchRegisterAsync = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = {
  handleRegisterErrors: registerErrorHandler,
  catchRegisterAsync
}; 