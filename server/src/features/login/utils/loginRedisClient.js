/**
 * Redis客户端工具 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 提供Redis客户端连接或内存存储替代
 *    - 提供基本的Redis操作方法
 *    - 支持真实Redis连接和内存模式
 *    - 支持速率限制功能的内存存储实现
 *    - 提供会话和令牌的业务操作方法
 * 
 * 2. 核心方法:
 *    - set: 设置键值
 *    - get: 获取键值
 *    - del: 删除键
 *    - exists: 检查键是否存在
 *    - setSession: 设置会话数据
 *    - getSession: 获取会话数据
 *    - touchSession: 更新会话时间
 *    - setTokens: 设置令牌
 *    - getTokens: 获取令牌
 * 
 * 3. 实现特点:
 *    - 支持内存存储模式作为Redis替代
 *    - 提供与Redis兼容的API接口
 *    - 详细的操作日志
 */

const logger = require('./loginLogger').forModule('UTILS_REDIS');

// 安全导入Redis配置
const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    logger.error(`导入模块 ${modulePath} 失败: ` + error.message);
    logger.logError(error);
    return null;
  }
};

// 尝试导入Redis配置和客户端
const config = safeRequire('../config');
const redisConfig = config ? config.redis : safeRequire('../config/loginRedis');
const Redis = safeRequire('ioredis');

// 内存存储实现
class MemoryStore {
  constructor() {
    this.store = new Map();
    this.timeouts = new Map();
  
  }

  // 设置键值对，支持过期时间
  async set(key, value, option) {
    let expireTime = null;
    
    // 处理过期时间
    if (option && option.EX) {
      expireTime = option.EX * 1000; // 转换为毫秒
      
      // 清除之前的定时器
      if (this.timeouts.has(key)) {
        clearTimeout(this.timeouts.get(key));
      }
      
      // 设置新的定时器
      const timeout = setTimeout(() => {
        this.store.delete(key);
        this.timeouts.delete(key);
      }, expireTime);
      
      this.timeouts.set(key, timeout);
    }
    
    // 存储值
    this.store.set(key, value);
    return 'OK';
  }

  // 获取键值
  async get(key) {
    return this.store.get(key) || null;
  }

  // 删除键
  async del(key) {
    if (this.timeouts.has(key)) {
      clearTimeout(this.timeouts.get(key));
      this.timeouts.delete(key);
    }
    return this.store.delete(key) ? 1 : 0;
  }

  // 检查键是否存在
  async exists(key) {
    return this.store.has(key) ? 1 : 0;
  }
  
  // 关闭连接
  async quit() {
    // 清理所有定时器
    for (const timeout of this.timeouts.values()) {
      clearTimeout(timeout);
    }
    this.store.clear();
    this.timeouts.clear();
    return 'OK';
  }
  
  // 模拟事件监听器
  on(event, callback) {
    if (event === 'connect') {
      // 立即触发connect事件
      setTimeout(callback, 0);
    }
    return this;
  }

  // 设置带有过期时间的key
  async setex(key, seconds, value) {
    return this.set(key, value, { EX: seconds });
  }
  
  // 查找匹配模式的键
  async keys(pattern) {
    const result = [];
    const regex = new RegExp(pattern.replace('*', '.*'));
    
    for (const key of this.store.keys()) {
      if (regex.test(key)) {
        result.push(key);
      }
    }
    
    return result;
  }
  
  // 设置键的过期时间
  async expire(key, seconds) {
    if (!this.store.has(key)) {
      return 0;
    }
    
    // 获取当前值
    const value = this.store.get(key);
    
    // 重设带过期时间
    await this.set(key, value, { EX: seconds });
    
    return 1;
  }
}

// 速率限制用的内存存储
class RateLimitMemoryStore {
  constructor() {
    this.storage = new Map();
    this.timerCleanup();
  }

  // 每小时清理一次过期数据
  timerCleanup() {
    setInterval(() => {
      const now = Date.now();
      for (const [key, data] of this.storage.entries()) {
        if (data.expires < now) {
          this.storage.delete(key);
        }
      }
    }, 60 * 60 * 1000);
  }

  // 递增计数方法
  increment(key) {
    const now = Date.now();
    const data = this.storage.get(key) || { count: 0, expires: now + (60 * 60 * 1000) }; // 1小时过期
    
    data.count += 1;
    this.storage.set(key, data);
    
    return data.count;
  }

  // 重置计数方法
  resetKey(key) {
    return this.storage.delete(key);
  }

  // 获取计数方法
  getValue(key) {
    const data = this.storage.get(key);
    return data ? data.count : 0;
  }
}

// 创建Redis客户端或内存存储实例
let redisClient;
let useRedis = false;
const MAX_RETRY_ATTEMPTS = 3;

// 添加标志，避免重复创建内存存储
let hasTriedRedis = false;
let hasSwitchedToMemory = false;

try {
  // 检查是否有Redis配置且环境变量明确要求使用Redis
  const useRealRedis = process.env.USE_REDIS === 'true';
  
  if (Redis && redisConfig && useRealRedis && !hasTriedRedis) {
    hasTriedRedis = true;
    logger.info('尝试连接Redis服务器...');
    
    redisClient = new Redis({
      host: redisConfig.host,
      port: redisConfig.port,
      password: redisConfig.password,
      db: redisConfig.db,
      keyPrefix: redisConfig.keyPrefix,
      // 使用配置中的重试策略，如果有的话
      retryStrategy: function(times) {
        // 如果重试次数超过限制，则放弃重试
        if (times > MAX_RETRY_ATTEMPTS) {
          logger.warn(`Redis连接失败，已尝试${times}次，超过最大次数(${MAX_RETRY_ATTEMPTS})，不再重试。将使用内存存储模式代替。`);
          // 返回null表示不再重试，改用内存模式
          switchToMemoryStore();
          return null;
        }
        return Math.min(times * 200, 2000);
      }
    });

    // 记录Redis连接错误
    redisClient.on('error', (err) => {
      // 记录完整的错误信息，包括错误类型、消息和堆栈
      logger.error(`Redis连接错误: ${err.name} - ${err.message}`);
      logger.error(`错误详情: ${err.stack || '无堆栈信息'}`);
    });

    // 连接成功
    redisClient.on('connect', () => {
      logger.info('Redis连接成功');
      useRedis = true;
    });
  } else {
    // 如果没有Redis配置或库，或未明确要求使用Redis，直接使用内存存储
    switchToMemoryStore();
  }
} catch (error) {
  logger.error('Redis客户端创建失败:', error);
  // 使用内存存储作为备选
  switchToMemoryStore();
}

// 切换到内存存储模式的函数
function switchToMemoryStore() {
  // 防止重复切换
  if (hasSwitchedToMemory) return;
  hasSwitchedToMemory = true;
  
  // 先尝试关闭Redis连接
  if (redisClient && typeof redisClient.disconnect === 'function') {
    try {
      redisClient.disconnect();
    } catch (e) {
      // 忽略关闭错误
    }
  }
  
  // 创建内存存储

  redisClient = new MemoryStore();
  useRedis = false;
  logger.info('已切换到内存存储模式');
}

// 创建速率限制内存存储实例
const rateLimitStore = new RateLimitMemoryStore();

// 辅助函数：生成Redis键名
const generateKey = (prefix, id) => `${prefix}:${id}`;

// 获取Redis客户端实例
const getRedisClient = () => useRedis ? redisClient : null;

// 关闭Redis连接
const closeRedisConnection = async () => {
  try {
    if (redisClient) {
      await redisClient.quit();
      redisClient = null;
      logger.info('Redis连接已关闭');
    }
  } catch (error) {
    logger.error('关闭Redis连接失败:', error);
    throw error;
  }
};

// 合并loginRedis.js的业务方法
const redisService = {
  /**
   * 生成Redis键名
   * @param {string} prefix 前缀
   * @param {string} id 标识符
   * @returns {string} 完整的键名
   */
  _generateKey(prefix, id) {
    return `${prefix}${id}`;
  },

  /**
   * 设置会话数据
   * @param {string} userId 用户ID
   * @param {Object} sessionData 会话数据
   * @param {number} ttl 过期时间（秒）
   */
  async setSession(userId, sessionData, ttl = config?.session?.store?.ttl || 3600) {
    const prefix = redisConfig?.sessionPrefix || 'sess:';
    const key = this._generateKey(prefix, userId);
    try {
      await redisClient.setex(key, ttl, JSON.stringify(sessionData));
      logger.debug(`设置会话成功: ${key}`);
    } catch (error) {
      logger.error(`设置会话失败: ${key}`, error);
      throw error;
    }
  },

  /**
   * 获取会话数据
   * @param {string} userId 用户ID
   * @returns {Promise<Object>} 会话数据
   */
  async getSession(userId) {
    const prefix = redisConfig?.sessionPrefix || 'sess:';
    const key = this._generateKey(prefix, userId);
    try {
      const data = await redisClient.get(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      logger.error(`获取会话失败: ${key}`, error);
      throw error;
    }
  },

  /**
   * 删除会话
   * @param {string} userId 用户ID
   */
  async removeSession(userId) {
    const prefix = redisConfig?.sessionPrefix || 'sess:';
    const key = this._generateKey(prefix, userId);
    try {
      await redisClient.del(key);
      logger.debug(`删除会话成功: ${key}`);
    } catch (error) {
      logger.error(`删除会话失败: ${key}`, error);
      throw error;
    }
  },

  /**
   * 设置令牌
   * @param {string} userId 用户ID
   * @param {Object} tokens 令牌对象
   * @param {number} ttl 过期时间（秒）
   */
  async setTokens(userId, tokens, ttl = config?.session?.store?.refreshTTL || 604800) {
    const prefix = redisConfig?.tokenPrefix || 'token:';
    const key = this._generateKey(prefix, userId);
    try {
      await redisClient.setex(key, ttl, JSON.stringify(tokens));
      logger.debug(`设置令牌成功: ${key}`);
    } catch (error) {
      logger.error(`设置令牌失败: ${key}`, error);
      throw error;
    }
  },

  /**
   * 获取令牌
   * @param {string} userId 用户ID
   * @returns {Promise<Object>} 令牌对象
   */
  async getTokens(userId) {
    const prefix = redisConfig?.tokenPrefix || 'token:';
    const key = this._generateKey(prefix, userId);
    try {
      const data = await redisClient.get(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      logger.error(`获取令牌失败: ${key}`, error);
      throw error;
    }
  },

  /**
   * 删除令牌
   * @param {string} userId 用户ID
   */
  async removeTokens(userId) {
    const prefix = redisConfig?.tokenPrefix || 'token:';
    const key = this._generateKey(prefix, userId);
    try {
      await redisClient.del(key);
      logger.debug(`删除令牌成功: ${key}`);
    } catch (error) {
      logger.error(`删除令牌失败: ${key}`, error);
      throw error;
    }
  },

  /**
   * 检查并更新会话活动时间
   * @param {string} userId 用户ID
   * @returns {Promise<boolean>} 会话是否有效
   */
  async touchSession(userId) {
    const prefix = redisConfig?.sessionPrefix || 'sess:';
    const key = this._generateKey(prefix, userId);
    try {
      const exists = await redisClient.exists(key);
      if (exists) {
        await redisClient.expire(key, config?.session?.store?.ttl || 3600);
        return true;
      }
      return false;
    } catch (error) {
      logger.error(`更新会话活动时间失败: ${key}`, error);
      throw error;
    }
  },

  /**
   * 获取用户的所有活动会话
   * @param {string} userId 用户ID
   * @returns {Promise<Array>} 会话列表
   */
  async getUserSessions(userId) {
    const prefix = redisConfig?.sessionPrefix || 'sess:';
    const pattern = this._generateKey(prefix, `${userId}:*`);
    try {
      const keys = await redisClient.keys(pattern);
      if (!keys.length) return [];

      const sessions = await Promise.all(
        keys.map(async (key) => {
          const data = await redisClient.get(key);
          return data ? JSON.parse(data) : null;
        })
      );

      return sessions.filter(Boolean);
    } catch (error) {
      logger.error(`获取用户会话列表失败: ${userId}`, error);
      throw error;
    }
  },

  /**
   * 清理过期的会话
   */
  async cleanupSessions() {
    try {
      // 实现会话清理逻辑
      logger.info('开始清理过期会话');
      // TODO: 实现会话清理
    } catch (error) {
      logger.error('清理过期会话失败:', error);
      throw error;
    }
  }
};

// 导出函数和对象
module.exports = {
  // Redis客户端实例
  client: redisClient,
  
  // 速率限制存储
  rateLimitStore,
  
  // 获取Redis客户端函数
  getRedisClient,
  
  // 关闭连接函数
  closeConnection: closeRedisConnection,
  
  // 帮助函数
  generateKey,
  
  // 是否使用真实Redis
  useRedis,
  
  // 会话和令牌服务方法
  ...redisService
}; 