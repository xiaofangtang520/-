/**
 * 注册模块的Redis配置
 */
export const redisConfig = {
  keyPrefix: 'register:', // 注册模块的key前缀
  // 验证码相关
  verifyCode: {
    ttl: 5 * 60, // 验证码5分钟有效
    length: 6 // 6位验证码
  },
  // 限流相关
  rateLimit: {
    ttl: 60 * 60 // 限流记录保存1小时
  }
}; 