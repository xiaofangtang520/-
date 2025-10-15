/**
 * 会话管理配置模块
 * 
 * 功能说明：
 * 1. 配置会话Cookie的安全属性
 * 2. 管理Redis会话存储机制
 * 3. 控制会话活动和超时策略
 * 4. 实现账户锁定保护
 * 5. 配置会话续期机制
 * 6. 管理设备追踪功能
 * 
 * 核心功能：
 * - Cookie安全配置
 * - Redis会话存储
 * - 会话活动监控
 * - 并发会话控制
 * - 账户锁定策略
 * - 会话自动续期
 * - 设备管理
 * - 环境特定的会话策略
 */

const env = process.env.NODE_ENV || 'development';
const logger = require('../utils/loginLogger').forModule('CONFIG_SESSION');

try {
  const baseSessionConfig = {
    // 会话基本配置
    cookie: {
      secure: env === 'production',
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000 // 24小时
    },

    // 会话存储
    store: {
      type: 'redis', // 使用Redis存储会话
      prefix: 'login:sess:', // Redis key前缀
      ttl: parseInt(process.env.SESSION_TTL || '86400', 10), // 24小时
      refreshTTL: 7 * 24 * 60 * 60, // 刷新token有效期7天
      cleanupInterval: 60 * 60, // 每小时清理过期会话
      // Redis存储选项
      redis: {
        keyPrefix: 'login:', // 登录模块的key前缀
        sessionKey: 'sess:', // 会话key前缀
        tokenKey: 'token:', // 令牌key前缀
        userKey: 'user:', // 用户key前缀
      }
    },

    // 会话活动配置
    activity: {
      // 会话超时时间（秒）
      maxIdleTime: parseInt(process.env.SESSION_MAX_IDLE_TIME || '1800', 10), // 30分钟
      // 是否允许并发会话
      allowConcurrent: process.env.SESSION_ALLOW_CONCURRENT === 'true',
      // 最大并发会话数
      maxConcurrentSessions: parseInt(process.env.SESSION_MAX_CONCURRENT || '5', 10),
      // 是否踢出旧会话
      kickOutOldSession: true
    },

    // 账户锁定配置
    accountLocking: {
      enabled: true,
      maxFailedAttempts: parseInt(process.env.SESSION_MAX_FAILED_ATTEMPTS || '5', 10),
      lockDuration: parseInt(process.env.SESSION_LOCK_DURATION || '1800', 10), // 30分钟
      adminLockDuration: parseInt(process.env.SESSION_ADMIN_LOCK_DURATION || '86400', 10), // 24小时
      // 递增锁定时间
      incrementalLocking: {
        enabled: true,
        multiplier: 2,
        maxDuration: 24 * 60 * 60 // 最长锁定24小时
      }
    },

    // 会话续期配置
    renewal: {
      enabled: true,
      threshold: 30 * 60, // 剩余30分钟时续期
      extendBy: 60 * 60 // 续期1小时
    },

    // 设备追踪
    deviceTracking: {
      enabled: true,
      maxDevices: 5, // 最多记录5个设备
      trackLocation: true,
      requireApproval: false // 是否需要确认新设备
    }
  };

  const envConfig = {
    development: {
      cookie: {
        secure: false
      },
      store: {
        ttl: 2 * 60 * 60, // 开发环境2小时
        refreshTTL: 24 * 60 * 60 // 开发环境1天
      },
      activity: {
        maxIdleTime: 2 * 60 * 60,
        allowConcurrent: true,
        maxConcurrentSessions: 10
      },
      accountLocking: {
        maxFailedAttempts: 10,
        lockDuration: 5 * 60
      },
      deviceTracking: {
        maxDevices: 10,
        requireApproval: false
      }
    },
    test: {
      store: {
        ttl: 12 * 60 * 60, // 测试环境12小时
        refreshTTL: 3 * 24 * 60 * 60 // 测试环境3天
      },
      activity: {
        maxIdleTime: 60 * 60,
        maxConcurrentSessions: 3
      }
    },
    production: {
      cookie: {
        sameSite: 'strict'
      },
      store: {
        ttl: 24 * 60 * 60, // 生产环境24小时
        refreshTTL: 7 * 24 * 60 * 60 // 生产环境7天
      },
      activity: {
        maxIdleTime: 15 * 60,
        allowConcurrent: false,
        maxConcurrentSessions: 1
      },
      accountLocking: {
        maxFailedAttempts: 3,
        lockDuration: 60 * 60,
        incrementalLocking: {
          maxDuration: 48 * 60 * 60 // 最长锁定48小时
        }
      },
      deviceTracking: {
        maxDevices: 3,
        requireApproval: true
      }
    }
  };

  const sessionConfig = {
    ...baseSessionConfig,
    ...(envConfig[env] || {}),
    cookie: {
      ...baseSessionConfig.cookie,
      ...(envConfig[env]?.cookie || {})
    },
    store: {
      ...baseSessionConfig.store,
      ...(envConfig[env]?.store || {})
    },
    activity: {
      ...baseSessionConfig.activity,
      ...(envConfig[env]?.activity || {})
    },
    accountLocking: {
      ...baseSessionConfig.accountLocking,
      ...(envConfig[env]?.accountLocking || {}),
      incrementalLocking: {
        ...baseSessionConfig.accountLocking.incrementalLocking,
        ...(envConfig[env]?.accountLocking?.incrementalLocking || {})
      }
    },
    deviceTracking: {
      ...baseSessionConfig.deviceTracking,
      ...(envConfig[env]?.deviceTracking || {})
    }
  };

  module.exports = sessionConfig;
} catch (error) {
  logger.error('加载会话配置失败:', error);
  throw error;
} 