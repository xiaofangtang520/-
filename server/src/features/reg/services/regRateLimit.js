import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { rateLimitConfig } from '../config/rate-limit.config';
import { registerRedisService } from './redis.service';

class RegisterRateLimitService {
  constructor() {
    // 注册请求限流器
    this.registerLimiter = rateLimit({
      ...rateLimitConfig,
      store: new RedisStore({
        client: registerRedisService.client,
        prefix: 'rate-limit:register:',
        expiry: rateLimitConfig.windowMs / 1000
      })
    });

    // 验证码请求限流器
    this.verifyCodeLimiter = rateLimit({
      ...rateLimitConfig.verifyCode,
      store: new RedisStore({
        client: registerRedisService.client,
        prefix: 'rate-limit:verify:',
        expiry: rateLimitConfig.verifyCode.windowMs / 1000
      }),
      message: '验证码请求过于频繁，请稍后再试'
    });
  }

  // 获取注册限流中间件
  getRegisterMiddleware() {
    return this.registerLimiter;
  }

  // 获取验证码限流中间件
  getVerifyCodeMiddleware() {
    return this.verifyCodeLimiter;
  }

  // 检查IP是否可以注册
  async canRegister(ip) {
    const key = `rate-limit:register:${ip}`;
    const count = await registerRedisService.client.get(key);
    return !count || parseInt(count) < rateLimitConfig.max;
  }

  // 检查是否可以发送验证码
  async canSendVerifyCode(ip) {
    const key = `rate-limit:verify:${ip}`;
    const count = await registerRedisService.client.get(key);
    return !count || parseInt(count) < rateLimitConfig.verifyCode.max;
  }

  // 重置限流计数
  async resetCount(ip, type = 'register') {
    const key = `rate-limit:${type}:${ip}`;
    await registerRedisService.client.del(key);
  }
}

export const registerRateLimitService = new RegisterRateLimitService(); 