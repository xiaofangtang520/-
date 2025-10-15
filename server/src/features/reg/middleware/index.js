/**
 * 注册功能模块中间件索引
 * 
 * 本文件负责集中导出所有与注册相关的中间件
 */

const { registerValidation, validateEmail, validatePassword } = require('./regValidators');
const { handleError, asyncHandler } = require('./regErrorHandler');
const { registerLimiter } = require('./regRateLimiter');

module.exports = {
  // 表单验证中间件
  registerValidation,
  validateEmail,
  validatePassword,
  
  // 错误处理中间件
  handleError,
  asyncHandler,
  
  // 请求限制中间件
  registerLimiter
}; 