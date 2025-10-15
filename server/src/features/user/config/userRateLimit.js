/**
 * 用户模块的请求限制配置
 */
export const userRateLimit = {
  windowMs: 60 * 60 * 1000,  // 1小时窗口
  max: 100,  // 普通用户操作限制
  message: '操作过于频繁，请稍后再试',
  standardHeaders: true,
  legacyHeaders: false
}; 