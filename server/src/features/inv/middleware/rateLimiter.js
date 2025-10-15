const rateLimit = require('express-rate-limit');

/**
 * 自定义限制响应格式
 */
const customLimitHandler = (req, res) => {
  res.status(429).json({
    error: '请求过于频繁，请稍后再试',
    status: 429
  });
};

/**
 * 邀请码验证接口的限制
 */
const invitationLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5分钟窗口期
  max: 20, // 每IP最多20次请求
  standardHeaders: true,
  legacyHeaders: false,
  handler: customLimitHandler,
  skipSuccessfulRequests: true, // 成功的请求不计入限制
  message: { error: '请求过于频繁，请稍后再试', status: 429 }
});

module.exports = {
  invitationLimiter
}; 