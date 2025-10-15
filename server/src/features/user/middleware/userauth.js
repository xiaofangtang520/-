const jwt = require('jsonwebtoken');
const { jwt: jwtConfig } = require('../../login/config');
const { User } = require('../models');

/**
 * 用户认证中间件
 * 处理JWT令牌验证和权限检查
 */
const authenticate = async (req, res, next) => {
  try {
    // 获取请求中的令牌
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: '未提供认证令牌',
        code: 'UNAUTHORIZED'
      });
    }
    
    const token = authHeader.split(' ')[1];
    
    // 验证令牌
    const decoded = jwt.verify(token, jwtConfig.secret);
    
    // 查找用户（可选，取决于是否需要最新用户数据）
    const user = await User.findByPk(decoded.id);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: '用户不存在',
        code: 'UNAUTHORIZED'
      });
    }
    
    // 将用户信息附加到请求对象
    req.user = {
      id: user.id,
      username: user.username,
      role: user.role,
      email: user.email
    };
    
    next();
  } catch (error) {
    // 处理令牌验证错误
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({
        success: false,
        message: '令牌已过期',
        code: 'TOKEN_EXPIRED'
      });
    }
    
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({
        success: false,
        message: '无效的令牌',
        code: 'INVALID_TOKEN'
      });
    }
    
    // 其他错误
    return res.status(500).json({
      success: false,
      message: '认证过程中发生错误',
      code: 'AUTH_ERROR'
    });
  }
};

/**
 * 验证用户是否为管理员
 */
const isAdmin = (req, res, next) => {
  try {
    // 验证用户是否已通过身份验证
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: '需要认证',
        code: 'UNAUTHORIZED'
      });
    }
    
    // 检查用户角色
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: '需要管理员权限',
        code: 'FORBIDDEN'
      });
    }
    
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: '验证权限时发生错误',
      code: 'SERVER_ERROR'
    });
  }
};

/**
 * 验证用户角色权限
 * @param {string[]} roles - 允许的角色数组
 */
const hasRole = (roles) => {
  return (req, res, next) => {
    try {
      // 验证用户是否已通过身份验证
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: '需要认证',
          code: 'UNAUTHORIZED'
        });
      }
      
      // 检查用户角色是否在允许的角色列表中
      if (!roles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: '权限不足',
          code: 'FORBIDDEN'
        });
      }
      
      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: '验证权限时发生错误',
        code: 'SERVER_ERROR'
      });
    }
  };
};

module.exports = {
  authenticate,
  isAdmin,
  hasRole
}; 