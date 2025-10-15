/**
 * 注册频率限制中间件
 * 
 * 防止短时间内大量注册请求，可能是恶意攻击或滥用
 */

const rateLimit = require('express-rate-limit');
const { RegisterRateLimitError } = require('../utils/errors/registerErrors');

// 获取环境变量或使用默认值
const MAX_REGISTER_ATTEMPTS = parseInt(process.env.MAX_REGISTER_ATTEMPTS) || 3;
const REGISTER_WINDOW_MS = parseInt(process.env.REGISTER_WINDOW_MS) || 60 * 60 * 1000; // 1小时

/**
 * 注册请求频率限制中间件
 * 限制同一IP在一定时间内可以发起的注册请求数量
 */
const registerLimiter = rateLimit({
  windowMs: REGISTER_WINDOW_MS,
  max: MAX_REGISTER_ATTEMPTS,
  standardHeaders: true, // 返回标准的 RateLimit 头
  legacyHeaders: false, // 禁用 X-RateLimit-* 头
  
  // 自定义处理超出限制的请求
  handler: (req, res, next) => {
    // 计算重试时间（秒）
    const retryAfter = Math.ceil(REGISTER_WINDOW_MS / 1000);
    
    // 记录限制日志
    res.status(429).json({
      success: false,
      message: `注册请求次数过多，请在${retryAfter}秒后再试`,
      code: 'RATE_LIMIT_EXCEEDED'
    });
  },
  
  // 在头信息中显示速率限制信息
  headers: true,
  
  // 请求成功后不重置计时器
  skipSuccessfulRequests: false,
  
  // 跳过某些请求（例如对于内部网络或特定IP）
  skip: (req) => {
    // 如果是内部网络，跳过限制
    const ip = req.ip;
    if (ip === '127.0.0.1' || ip === '::1' || ip.startsWith('192.168.') || ip.startsWith('10.')) {
      return true;
    }
    return false;
  }
});

/**
 * 邮箱验证请求频率限制中间件
 * 限制同一IP在一定时间内可以发起的邮箱验证请求数量
 */
const emailVerificationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 5, // 限制每个IP 15分钟内最多5次请求
  standardHeaders: true,
  legacyHeaders: false,
  
  handler: (req, res, next) => {
    const retryAfter = Math.ceil(15 * 60);
    next(new RegisterRateLimitError(
      `邮箱验证请求次数过多，请在${retryAfter}秒后再试`,
      retryAfter
    ));
  }
});

module.exports = {
  registerLimiter,
  emailVerificationLimiter
}; 