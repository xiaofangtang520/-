/**
 * 用户模块的Redis配置
 */
export const userRedis = {
  keyPrefix: 'user:', // 用户模块的key前缀
  // 用户信息缓存
  cache: {
    ttl: 30 * 60, // 缓存30分钟
    maxItems: 10000 // 最多缓存1万个用户
  },
  // 限流相关
  rateLimit: {
    ttl: 60 * 60 // 限流记录保存1小时
  }
}; 