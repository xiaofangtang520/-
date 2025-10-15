/**
 * 登录请求速率限制服务
 * 
 * 防止恶意登录尝试和暴力破解攻击
 * 使用内存存储替代Redis存储
 */

const rateLimit = require('express-rate-limit');
// 移除Redis依赖
const config = require('../config');
const rateLimitConfig = config.rateLimit || {
  windowMs: 15 * 60 * 1000, // 15分钟窗口期
  max: 5, // 每个IP在窗口期内最多5次尝试
  standardHeaders: true,
  legacyHeaders: false
};

// 内存存储限流记录
const ipRequestMap = new Map();

const logger = require('../utils/loginLogger').forModule('SERVICE_RATELIMIT');

class LoginRateLimitService {
  constructor() {
    this.limiter = rateLimit({
      ...rateLimitConfig,
      // 使用内存存储
      store: {
        // 递增计数
        increment: (key) => {
          const now = Date.now();
          const record = ipRequestMap.get(key) || { count: 0, resetTime: now + rateLimitConfig.windowMs };
          
          record.count += 1;
          ipRequestMap.set(key, record);
          
          // 清理过期记录
          this.cleanupExpiredRecords();
          
          return Promise.resolve(record.count);
        },
        // 减少计数
        decrement: (key) => {
          const record = ipRequestMap.get(key);
          if (record && record.count > 0) {
            record.count -= 1;
            ipRequestMap.set(key, record);
          }
          return Promise.resolve();
        },
        // 重置计数
        resetKey: (key) => {
          ipRequestMap.delete(key);
          return Promise.resolve();
        }
      }
    });
    
    // 设置定期清理任务
    setInterval(() => this.cleanupExpiredRecords(), 60000); // 每分钟清理一次
  }

  // 清理过期记录
  cleanupExpiredRecords() {
    const now = Date.now();
    for (const [key, record] of ipRequestMap.entries()) {
      if (record.resetTime < now) {
        ipRequestMap.delete(key);
      }
    }
  }

  // 获取限流中间件
  getMiddleware() {
    return this.limiter;
  }

  // 手动检查IP是否被限流
  async isLimited(ip) {
    const key = `login:${ip}`;
    const record = ipRequestMap.get(key);
    return record ? record.count >= rateLimitConfig.max : false;
  }

  // 手动增加IP的请求计数
  async incrementCount(ip) {
    const key = `login:${ip}`;
    const now = Date.now();
    const record = ipRequestMap.get(key) || { count: 0, resetTime: now + rateLimitConfig.windowMs };
    
    record.count += 1;
    ipRequestMap.set(key, record);
    
    return record.count;
  }

  // 重置IP的请求计数
  async resetCount(ip) {
    const key = `login:${ip}`;
    ipRequestMap.delete(key);
    return true;
  }
}

module.exports = new LoginRateLimitService(); 