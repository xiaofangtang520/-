/**
 * 密码安全策略配置模块
 * 
 * 功能说明：
 * 1. 配置密码的加密和散列规则
 * 2. 定义密码复杂度要求和验证规则
 * 3. 管理密码过期和历史记录策略
 * 4. 配置密码重置和恢复流程
 * 5. 实现账户锁定保护机制
 * 
 * 核心功能：
 * - 密码散列算法配置
 * - 密码强度规则设置
 * - 密码有效期管理
 * - 密码历史追踪
 * - 重置流程控制
 * - 账户锁定策略
 * - 环境特定的安全级别
 */

const env = process.env.NODE_ENV || 'development';
const logger = require('../utils/loginLogger').forModule('CONFIG_PASSWORD');

try {
  const basePasswordConfig = {
    // 密码散列配置
    hash: {
      algorithm: 'bcrypt',
      saltRounds: parseInt(process.env.PASSWORD_SALT_ROUNDS || '10', 10)
    },

    // 密码规则
    rules: {
      minLength: parseInt(process.env.PASSWORD_MIN_LENGTH || '8', 10),
      maxLength: parseInt(process.env.PASSWORD_MAX_LENGTH || '64', 10),
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: true,
      allowedSpecialChars: '@$!%*?&#',
      // 密码复杂度正则
      complexityRegex: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,64}$/
    },
    
    // 密码有效期
    expiry: {
      enabled: true,
      days: parseInt(process.env.PASSWORD_EXPIRY_DAYS || '90', 10),
      warningDays: 7, // 过期前7天开始提醒
    },
    
    // 密码历史
    history: {
      enabled: true,
      size: parseInt(process.env.PASSWORD_HISTORY_SIZE || '5', 10), // 记住最近5个密码
      preventReuse: true // 禁止重用历史密码
    },

    // 重置密码
    reset: {
      tokenExpiry: 24 * 60 * 60, // 重置令牌24小时有效
      requireOldPassword: true, // 修改密码需要旧密码
      enforceStrongPassword: true // 强制使用强密码
    },

    // 密码锁定
    lockout: {
      enabled: true,
      maxAttempts: 5, // 5次失败后锁定
      duration: 30 * 60, // 锁定30分钟
      incrementalDelay: true // 递增延迟
    }
  };

  const envConfig = {
    development: {
      rules: {
        minLength: 6,
        requireSpecialChars: false,
        complexityRegex: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{6,}$/
      },
      expiry: {
        enabled: false
      },
      history: {
        size: 3
      },
      lockout: {
        maxAttempts: 10,
        duration: 5 * 60
      }
    },
    test: {
      expiry: {
        days: 180
      },
      lockout: {
        maxAttempts: 7
      }
    },
    production: {
      rules: {
        minLength: 10,
        maxLength: 128
      },
      expiry: {
        days: 60
      },
      history: {
        size: 10
      },
      lockout: {
        maxAttempts: 3,
        duration: 60 * 60
      }
    }
  };

  const passwordConfig = {
    ...basePasswordConfig,
    ...(envConfig[env] || {}),
    rules: {
      ...basePasswordConfig.rules,
      ...(envConfig[env]?.rules || {})
    },
    expiry: {
      ...basePasswordConfig.expiry,
      ...(envConfig[env]?.expiry || {})
    },
    history: {
      ...basePasswordConfig.history,
      ...(envConfig[env]?.history || {})
    },
    lockout: {
      ...basePasswordConfig.lockout,
      ...(envConfig[env]?.lockout || {})
    }
  };

  module.exports = passwordConfig;
} catch (error) {
  logger.error('加载密码配置失败:', error);
  throw error;
} 