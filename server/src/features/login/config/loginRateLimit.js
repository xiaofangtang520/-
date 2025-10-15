/**
 * 登录请求限制配置模块
 * 
 * 功能说明：
 * 1. 配置登录请求的频率限制规则
 * 2. 管理API访问速率控制
 * 3. 实现密码重置请求限制
 * 4. 配置IP黑名单机制
 * 5. 根据环境调整限制策略
 * 
 * 核心功能：
 * - Redis存储配置
 * - 登录尝试次数限制
 * - API请求频率控制
 * - 密码重置频率限制
 * - IP黑名单管理
 * - 环境特定的限制策略
 * - 违规行为计数和封禁
 */

const env = process.env.NODE_ENV || 'development';
const logger = require('../utils/loginLogger').forModule('CONFIG_RATELIMIT');

try {
  const baseRateLimitConfig = {
    // Redis存储配置
    store: {
      prefix: 'login:limit:', // 限流记录key前缀
      ttl: parseInt(process.env.RATE_LIMIT_TTL || '900', 10) // 默认15分钟
    },

    // 登录尝试限制
    login: {
      windowMs: 15 * 60 * 1000, // 15分钟窗口
      max: parseInt(process.env.LOGIN_MAX_ATTEMPTS || '5', 10), // 最大尝试次数
      message: '登录尝试次数过多，请15分钟后再试',
      standardHeaders: true, // 返回标准的RateLimit头
      legacyHeaders: false
    },

    // API请求限制
    api: {
      windowMs: 60 * 1000, // 1分钟窗口
      max: 60, // 每分钟最多60次请求
      message: '请求过于频繁，请稍后再试',
      standardHeaders: true,
      legacyHeaders: false
    },

    // 密码重置限制
    passwordReset: {
      windowMs: 60 * 60 * 1000, // 1小时窗口
      max: 3, // 每小时最多3次
      message: '密码重置请求过多，请1小时后再试'
    },

    // IP黑名单
    blacklist: {
      enabled: true,
      maxViolations: 10, // 累计违规次数
      banDuration: 24 * 60 * 60 // 封禁24小时
    }
  };

  const envConfig = {
    development: {
      login: {
        max: 20, // 开发环境放宽限制
        windowMs: 5 * 60 * 1000 // 5分钟窗口
      },
      api: {
        max: 300 // 开发环境放宽API限制
      },
      passwordReset: {
        max: 10
      },
      blacklist: {
        enabled: false
      }
    },
    test: {
      login: {
        max: 10
      },
      api: {
        max: 120
      }
    },
    production: {
      login: {
        max: 3, // 生产环境更严格
        windowMs: 30 * 60 * 1000 // 30分钟窗口
      },
      api: {
        max: 30 // 更严格的API限制
      },
      passwordReset: {
        max: 2,
        windowMs: 2 * 60 * 60 * 1000 // 2小时窗口
      },
      blacklist: {
        maxViolations: 5,
        banDuration: 48 * 60 * 60 // 封禁48小时
      }
    }
  };

  const rateLimitConfig = {
    ...baseRateLimitConfig,
    ...(envConfig[env] || {}),
    login: {
      ...baseRateLimitConfig.login,
      ...(envConfig[env]?.login || {})
    },
    api: {
      ...baseRateLimitConfig.api,
      ...(envConfig[env]?.api || {})
    },
    passwordReset: {
      ...baseRateLimitConfig.passwordReset,
      ...(envConfig[env]?.passwordReset || {})
    },
    blacklist: {
      ...baseRateLimitConfig.blacklist,
      ...(envConfig[env]?.blacklist || {})
    }
  };

  module.exports = rateLimitConfig;
} catch (error) {
  logger.error('加载限流配置失败:', error);
  throw error;
} 