import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { rateLimit as userRateLimit } from '../config';
import { redis as userRedis } from './';

class UserRateLimit {
  constructor() {
    this.limiter = rateLimit({
      ...userRateLimit,
      store: new RedisStore({
        client: userRedis.client,
        prefix: 'rate-limit:user:',
        expiry: userRateLimit.windowMs / 1000
      })
    });
  }

  // 获取通用限流中间件
  getMiddleware() {
    return this.limiter;
  }

  // 创建特定接口的限流器
  createEndpointLimiter(options) {
    return rateLimit({
      ...userRateLimit,
      ...options,
      store: new RedisStore({
        client: userRedis.client,
        prefix: `rate-limit:user:${options.endpoint}:`,
        expiry: (options.windowMs || userRateLimit.windowMs) / 1000
      })
    });
  }

  // 检查用户是否被限流
  async isLimited(userId, endpoint = 'default') {
    const key = `rate-limit:user:${endpoint}:${userId}`;
    const count = await userRedis.client.get(key);
    return count ? parseInt(count) >= userRateLimit.max : false;
  }

  // 重置用户的限流计数
  async resetCount(userId, endpoint = 'default') {
    const key = `rate-limit:user:${endpoint}:${userId}`;
    await userRedis.client.del(key);
  }
}

export const userRateLimit = new UserRateLimit(); 