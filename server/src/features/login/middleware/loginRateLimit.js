/**
 * 登录频率限制中间件 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 限制短时间内的登录尝试次数
 *    - 防止暴力破解攻击
 *    - 保护登录、登出和令牌刷新端点
 * 
 * 2. 核心中间件:
 *    - limitLoginRequests: 限制登录请求频率
 *    - limitLogoutRequests: 限制登出请求频率
 *    - limitRefreshRequests: 限制令牌刷新请求频率
 * 
 * 3. 实现特点:
 *    - 使用内存存储限制计数器
 *    - 支持不同的时间窗口和请求阈值
 *    - 可配置的限制策略
 */

const expressRateLimit = require('express-rate-limit');
const Redis = require('ioredis');
const logger = require('../utils/loginLogger').forModule('RATE_LIMIT');
const config = require('../config');
const { LoginRateLimitError } = require('../utils/loginError');
const { logToFile } = require('../models/loginUserModel');

// 使用内存存储代替Redis
const memoryStore = {
  // 存储请求记录: { key: { count: number, timestamp: number } }
  requests: {},
  
  // 添加请求记录
  increment: function(key) {
    const now = Date.now();
    
    // 如果记录不存在或已过期，创建新记录
    if (!this.requests[key] || now - this.requests[key].timestamp > 60000) {
      this.requests[key] = { count: 1, timestamp: now };
      return 1;
    }
    
    // 增加计数
    this.requests[key].count += 1;
    return this.requests[key].count;
  },
  
  // 获取当前计数
  getCount: function(key) {
    const now = Date.now();
    if (!this.requests[key] || now - this.requests[key].timestamp > 60000) {
      return 0;
    }
    return this.requests[key].count;
  },
  
  // 重置计数
  reset: function(key) {
    delete this.requests[key];
  },
  
  // 清理过期记录
  cleanup: function() {
    const now = Date.now();
    for (const key in this.requests) {
      if (now - this.requests[key].timestamp > 60000) {
        delete this.requests[key];
      }
    }
  }
};

// 每5分钟清理一次过期记录
setInterval(() => memoryStore.cleanup(), 5 * 60 * 1000);

/**
 * 创建速率限制中间件
 * 
 * @param {Object} options - 速率限制选项
 * @param {number} options.windowMs - 时间窗口大小(毫秒)
 * @param {number} options.max - 在windowMs时间内允许的最大请求数
 * @param {string} options.message - 达到限制时的错误消息
 * @param {Function} options.keyGenerator - 用于生成唯一键的函数
 * @returns {Function} Express中间件函数
 */
const rateLimit = (options = {}) => {
  const {
    windowMs = 60 * 1000, // 默认1分钟
    max = 5, // 默认5次请求/分钟
    message = '请求过于频繁，请稍后再试',
    keyGenerator = (req) => req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress
  } = options;
  
  return (req, res, next) => {
    const key = keyGenerator(req);
    const count = memoryStore.increment(key);
    
    // 将剩余请求数添加到响应头
    res.setHeader('X-RateLimit-Limit', max);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, max - count));
    
    // 检查是否超过限制
    if (count > max) {
      return res.status(429).json({
        success: false,
        message: message
      });
    }
    
    next();
  };
};

// 获取环境变量或使用默认值
const MAX_LOGIN_ATTEMPTS = parseInt(process.env.MAX_LOGIN_ATTEMPTS) || 5;
const LOGIN_WINDOW_MS = parseInt(process.env.LOGIN_WINDOW_MS) || 15 * 60 * 1000; // 默认15分钟
const LOGOUT_MAX_REQUESTS = parseInt(process.env.LOGOUT_MAX_REQUESTS) || 10;
const LOGOUT_WINDOW_MS = parseInt(process.env.LOGOUT_WINDOW_MS) || 60 * 1000; // 默认1分钟
const REFRESH_MAX_REQUESTS = parseInt(process.env.REFRESH_MAX_REQUESTS) || 20;
const REFRESH_WINDOW_MS = parseInt(process.env.REFRESH_WINDOW_MS) || 5 * 60 * 1000; // 默认5分钟

/**
 * 登录请求频率限制中间件
 * 基于IP地址和用户名限制登录请求频率
 */
const limitLoginRequests = rateLimit({
  windowMs: LOGIN_WINDOW_MS,
  max: MAX_LOGIN_ATTEMPTS,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res, next, options) => {
    const retryAfterSeconds = Math.ceil(options.windowMs / 1000);
    throw new LoginRateLimitError(retryAfterSeconds);
  },
  keyGenerator: (req) => {
    if (req.body && req.body.username) {
      return `${req.body.username}:${req.ip}`;
    }
    return req.ip;
  }
});

/**
 * 登出请求频率限制中间件
 * 防止登出端点被滥用
 */
const limitLogoutRequests = rateLimit({
  windowMs: LOGOUT_WINDOW_MS,
  max: LOGOUT_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: '请求过于频繁，请稍后再试',
      errorCode: 'RATE_LIMIT_EXCEEDED'
    });
  }
});

/**
 * 令牌刷新频率限制中间件
 * 防止令牌刷新端点被滥用
 */
const limitRefreshRequests = rateLimit({
  windowMs: REFRESH_WINDOW_MS,
  max: REFRESH_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: '刷新令牌请求过于频繁，请稍后再试',
      errorCode: 'RATE_LIMIT_EXCEEDED'
    });
  }
});

/**
 * 通用认证API限制中间件
 */
const authLimiter = rateLimit({
  windowMs: 60 * 1000, // 1分钟
  max: 50, // 每个IP在窗口期内最多50次请求
  standardHeaders: true,
  message: {
    success: false,
    message: '请求过于频繁，请稍后再试',
    code: 'AUTH_RATE_LIMIT_EXCEEDED'
  }
});

// API请求限制
const limitApiRequests = rateLimit({
  windowMs: 60 * 1000, // 1分钟
  max: 60, // 限制60次请求
  message: {
    success: false,
    message: '请求过于频繁，请稍后再试',
    error: 'API_RATE_LIMIT_EXCEEDED'
  }
});

module.exports = {
  limitLoginRequests,
  limitLogoutRequests,
  limitRefreshRequests,
  authLimiter,
  limitApiRequests,
  rateLimiter: rateLimit, // 导出自定义的rateLimit函数
  memoryStore
}; 