import Redis from 'ioredis';
import { redis as userRedisConfig } from '../config';

class UserRedis {
  constructor() {
    this.client = new Redis({
      keyPrefix: userRedisConfig.keyPrefix
    });
  }

  // 用户信息缓存
  async setUserCache(userId, userData) {
    const key = `cache:${userId}`;
    await this.client.setex(key, userRedisConfig.cache.ttl, JSON.stringify(userData));
  }

  async getUserCache(userId) {
    const key = `cache:${userId}`;
    const data = await this.client.get(key);
    return data ? JSON.parse(data) : null;
  }

  async removeUserCache(userId) {
    const key = `cache:${userId}`;
    await this.client.del(key);
  }

  // 批量获取用户缓存
  async multiGetUserCache(userIds) {
    const keys = userIds.map(id => `cache:${id}`);
    const data = await this.client.mget(keys);
    return data.map(item => item ? JSON.parse(item) : null);
  }

  // 清理过期缓存
  async cleanupCache() {
    const pattern = `${userRedisConfig.keyPrefix}cache:*`;
    const keys = await this.client.keys(pattern);
    if (keys.length > userRedisConfig.cache.maxItems) {
      // 按照LRU策略删除多余的键
      const toDelete = keys.slice(userRedisConfig.cache.maxItems);
      if (toDelete.length > 0) {
        await this.client.del(toDelete);
      }
    }
  }
}

export const userRedis = new UserRedis(); 