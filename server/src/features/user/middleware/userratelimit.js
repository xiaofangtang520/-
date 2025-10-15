const rateLimit = require('express-rate-limit');
const { AppError } = require('../utils/userError');

/**
 * 自定义限制响应格式
 * @param {Object} req 请求对象
 * @param {Object} res 响应对象
 */
const customLimitHandler = (req, res) => {
  res.status(429).json({
    error: '请求过于频繁，请稍后再试',
    status: 429
  });
};

/**
 * 登录速率限制
 */
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 5, // 限制每个IP 15分钟内最多5次请求
  message: '登录尝试次数过多，请稍后再试',
  standardHeaders: true,
  legacyHeaders: false
});

/**
 * 注册速率限制
 */
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1小时
  max: 3, // 限制每个IP 1小时内最多3次请求
  message: '注册请求次数过多，请稍后再试',
  standardHeaders: true,
  legacyHeaders: false
});

/**
 * 密码重置速率限制
 */
const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1小时
  max: 3, // 限制每个IP 1小时内最多3次请求
  message: '密码重置请求次数过多，请稍后再试',
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = {
  loginLimiter,
  registerLimiter,
  passwordResetLimiter
}; 