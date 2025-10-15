/**
 * 合作伙伴状态API认证中间件
 * 提供API令牌验证和速率限制功能
 */

const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { jwt: jwtConfig } = require('../../login/config');
const { User } = require('../models');

// 创建API请求速率限制器
const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100, // 每个IP在windowMs内最多100个请求
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: '请求频率过高，请稍后再试',
    code: 'RATE_LIMIT_EXCEEDED'
  },
  keyGenerator: (req) => {
    // 使用客户端IP或API令牌作为限制键
    return req.headers['x-api-key'] || req.ip;
  },
  skip: (req) => {
    // 白名单检查（例如内部请求）
    const skipTokens = process.env.RATE_LIMIT_SKIP_TOKENS || '';
    const skipToken = req.headers['x-rate-limit-skip'];
    if (skipToken && skipTokens.split(',').includes(skipToken)) {
      return true;
    }
    return false;
  },
  handler: (req, res) => {
    const clientIp = req.ip || req.connection.remoteAddress;
    const limitCheck = req.rateLimit;
    
    // 速率限制响应
    // 移除日志记录
    
    // 返回限制响应，包含重试信息
    res.status(429).json({
      success: false,
      message: '请求频率过高，请稍后再试',
      code: 'RATE_LIMIT_EXCEEDED',
      retryAfter: Math.ceil(limitCheck.resetTime - Date.now()) / 1000
    });
  }
});

/**
 * 验证JWT令牌
 */
const authenticateToken = (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: '未提供认证令牌',
        code: 'TOKEN_REQUIRED'
      });
    }
    
    jwt.verify(token, jwtConfig.secret, (err, user) => {
      if (err) {
        if (err.name === 'TokenExpiredError') {
          return res.status(401).json({
            success: false,
            message: '令牌已过期',
            code: 'TOKEN_EXPIRED'
          });
        }
        
        return res.status(403).json({
          success: false,
          message: '无效的令牌',
          code: 'INVALID_TOKEN'
        });
      }
      
      req.user = user;
      next();
    });
  } catch (error) {
    console.error('认证令牌验证错误:', error);
    return res.status(500).json({
      success: false,
      message: '认证过程中出现错误',
      code: 'AUTH_ERROR'
    });
  }
};

/**
 * 检查用户是否为合作伙伴或管理员
 */
const checkPartnerOrAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: '需要认证',
      code: 'AUTHENTICATION_REQUIRED'
    });
  }
  
  // 检查用户是否为合作伙伴或管理员
  if (req.user.is_partner || (req.user.roles && req.user.roles.includes('admin'))) {
    return next();
  }
  
  return res.status(403).json({
    success: false,
    message: '需要合作伙伴或管理员权限',
    code: 'INSUFFICIENT_PERMISSIONS'
  });
};

/**
 * 验证合作伙伴API访问令牌
 */
const verifyPartnerApiToken = async (req, res, next) => {
  try {
    // 移除日志记录
    
    // 从请求头或查询参数获取令牌
    const token = req.headers.authorization?.split(' ')[1] || req.query.token;
    
    if (!token) {
      // 移除日志记录
      return res.status(401).json({
        success: false,
        message: '需要API访问令牌',
        code: 'UNAUTHORIZED'
      });
    }
    
    // 验证令牌
    const decoded = jwt.verify(token, jwtConfig.secret);
    
    // 验证令牌包含必要的声明
    if (!decoded.userId || !decoded.partnerId) {
      // 移除日志记录
      return res.status(401).json({
        success: false,
        message: '无效的API令牌',
        code: 'INVALID_TOKEN'
      });
    }
    
    // 查找用户和合作伙伴信息
    const user = await User.findByPk(decoded.userId);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: '无效的用户',
        code: 'UNAUTHORIZED'
      });
    }
    
    // 将合作伙伴信息附加到请求
    req.partner = {
      id: decoded.partnerId,
      userId: decoded.userId,
      role: user.role,
      permissions: decoded.permissions || []
    };
    
    // 移除日志记录
    
    next();
  } catch (err) {
    // 处理令牌验证错误
    if (err instanceof jwt.TokenExpiredError) {
      // 移除日志记录
      return res.status(401).json({
        success: false,
        message: 'API令牌已过期',
        code: 'TOKEN_EXPIRED'
      });
    }
    
    if (err instanceof jwt.JsonWebTokenError) {
      // 移除日志记录
      return res.status(401).json({
        success: false,
        message: '无效的API令牌',
        code: 'INVALID_TOKEN'
      });
    }
    
    // 其他错误
    // 移除日志记录
    return res.status(500).json({
      success: false,
      message: '验证API令牌时发生错误',
      code: 'AUTH_ERROR'
    });
  }
};

/**
 * 验证用户是否有权访问特定资源
 * @param {string} resource - 资源标识符
 * @param {string} action - 操作类型（read, write, admin）
 */
const hasPermission = (resource, action) => {
  return (req, res, next) => {
    try {
      // 验证用户是否已认证
      if (!req.partner) {
        // 移除日志记录
        return res.status(401).json({
          success: false,
          message: '需要认证',
          code: 'UNAUTHORIZED'
        });
      }
      
      // 如果是管理员，允许所有操作
      if (req.partner.role === 'admin') {
        return next();
      }
      
      // 检查特定权限
      const permissionKey = `${resource}:${action}`;
      if (!req.partner.permissions.includes(permissionKey)) {
        // 移除日志记录
        return res.status(403).json({
          success: false,
          message: '权限不足',
          code: 'FORBIDDEN'
        });
      }
      
      next();
    } catch (error) {
      // 移除日志记录
      return res.status(500).json({
        success: false,
        message: '验证权限时发生错误',
        code: 'SERVER_ERROR'
      });
    }
  };
};

module.exports = {
  apiRateLimiter,
  verifyPartnerApiToken,
  hasPermission,
  authenticateToken,
  checkPartnerOrAdmin
}; 