/**
 * 用户信息缓存服务
 * 使用内存缓存减少数据库查询，提高API性能
 */

// 简单的内存缓存实现
const userCacheMap = new Map();
const CACHE_TTL = 10 * 60 * 1000; // 10分钟过期时间

class UserCache {
  /**
   * 生成用户缓存键
   * @param {number|string} userId 用户ID
   * @returns {string} 缓存键
   */
  generateUserCacheKey(userId) {
    return `user:${userId}`;
  }

  /**
   * 从缓存获取用户数据
   * @param {number|string} userId 用户ID
   * @returns {Object|null} 用户数据或null（如果缓存中不存在）
   */
  getUserFromCache(userId) {
    const key = this.generateUserCacheKey(userId);
    const cachedItem = userCacheMap.get(key);
    
    if (!cachedItem) {
      console.log(`缓存未命中: ${key}`);
      return null;
    }
    
    // 检查缓存是否过期
    if (Date.now() > cachedItem.expiresAt) {
      console.log(`缓存已过期: ${key}`);
      userCacheMap.delete(key);
      return null;
    }
    
    console.log(`缓存命中: ${key}`);
    return cachedItem.data;
  }

  /**
   * 将用户数据存入缓存
   * @param {number|string} userId 用户ID
   * @param {Object} userData 用户数据
   */
  setUserInCache(userId, userData) {
    const key = this.generateUserCacheKey(userId);
    const expiresAt = Date.now() + CACHE_TTL;
    
    userCacheMap.set(key, { 
      data: userData, 
      expiresAt 
    });
    
    console.log(`缓存已更新: ${key}`);
  }

  /**
   * 清除用户缓存
   * @param {number|string} userId 用户ID
   */
  invalidateUserCache(userId) {
    const key = this.generateUserCacheKey(userId);
    userCacheMap.delete(key);
    console.log(`缓存已清除: ${key}`);
  }

  /**
   * 清除所有用户缓存
   */
  clearAllUserCache() {
    userCacheMap.clear();
    console.log('所有用户缓存已清除');
  }
}

export const userCache = new UserCache(); 