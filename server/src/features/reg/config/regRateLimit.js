/**
 * 注册模块的请求限制配置
 */
export const rateLimitConfig = {
  windowMs: 60 * 60 * 1000,  // 1小时窗口
  max: 3,  // 每个IP最多注册3个账号
  message: '注册次数超限，请稍后再试',
  standardHeaders: true,
  legacyHeaders: false,
  // 验证码相关限制
  verifyCode: {
    windowMs: 60 * 1000, // 1分钟窗口
    max: 1 // 每分钟只能发送1次验证码
  }
}; 