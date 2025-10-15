/**
 * 认证中间件 - 功能说明：
 * 
 * 1. 核心功能：
 *    - JWT令牌验证与解析
 *    - 用户身份认证
 *    - 角色权限控制
 *    - 资源访问控制
 *    - 合作伙伴身份验证
 * 
 * 2. 中间件列表：
 *    - authenticateToken: JWT令牌验证
 *    - checkAdmin: 管理员权限检查
 *    - authorize: 基于角色的访问控制
 *    - optionalAuthenticate: 可选认证
 *    - requireAdmin: 管理员专用认证
 *    - requireOwnership: 资源所有权验证
 *    - checkPartnerStatus: 验证用户是否为合作伙伴
 * 
 * 3. 安全特性：
 *    - 令牌格式验证
 *    - 过期检查
 *    - 权限分级
 *    - 错误处理
 * 
 * 4. 使用说明：
 *    - 认证中间件需要在路由最前面
 *    - 权限中间件需要在认证后使用
 *    - 支持同时使用多个中间件
 */

/**
 * 认证中间件
 */

const { TokenError, AppError } = require('../utils/loginError');
const { tokenService, redisService } = require('../services');
const logger = require('../utils/loginLogger').forModule('MIDDLEWARE_AUTH');
const config = require('../config');

/**
 * 从请求头中提取令牌
 * @param {Object} req Express请求对象
 * @returns {string|null} 令牌字符串
 */
const extractToken = (req) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return null;
  
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') return null;
  
  return parts[1];
};

/**
 * 认证中间件
 * 验证访问令牌并附加用户信息
 */
const authenticateToken = async (req, res, next) => {
  logger.info('开始令牌认证');
  try {
    const token = extractToken(req);
    if (!token) {
      throw new TokenError('未提供认证令牌');
    }

    const decoded = await tokenService.verifyAccessToken(token);
    req.user = decoded;
    
    // 检查并更新会话活动时间
    const sessionValid = await redisService.touchSession(decoded.id);
    if (!sessionValid) {
      throw new TokenError('会话已过期，请重新登录');
    }

    logger.info('令牌认证成功:', { userId: decoded.id, role: decoded.role });
    next();
  } catch (error) {
    logger.error('令牌认证失败:', error);
    next(error);
  }
};

/**
 * 可选认证中间件
 * 如果提供了令牌则验证，但不强制要求
 */
const optionalAuthenticate = async (req, res, next) => {
  logger.info('开始可选令牌认证');
  try {
    const token = extractToken(req);
    if (!token) {
      logger.info('未提供令牌，继续处理请求');
      req.isAuthenticated = false;
      return next();
    }

    const decoded = await tokenService.verifyAccessToken(token);
    req.user = decoded;
    req.isAuthenticated = true;
    
    // 更新会话活动时间但不强制要求有效会话
    await redisService.touchSession(decoded.id);
    
    logger.info('可选令牌认证成功:', { userId: decoded.id, role: decoded.role });
    next();
  } catch (error) {
    logger.warn('可选令牌认证失败:', error);
    req.isAuthenticated = false;
    next();
  }
};

/**
 * 角色验证中间件
 * @param {string|string[]} roles 允许的角色
 */
const checkRole = (roles) => {
  const allowedRoles = Array.isArray(roles) ? roles : [roles];
  
  return (req, res, next) => {
    if (!req.user) {
      logger.warn('用户未认证');
      return res.status(401).json({
        success: false,
        message: '需要登录',
        code: 'AUTH_LOGIN_REQUIRED'
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      logger.warn('用户权限不足:', { 
        userRole: req.user.role, 
        requiredRoles: allowedRoles 
      });
      return res.status(403).json({
        success: false,
        message: '权限不足',
        code: 'AUTH_INSUFFICIENT_ROLE'
      });
    }

    next();
  };
};

/**
 * 权限验证中间件
 * @param {string|string[]} permissions 允许的权限
 */
const checkPermission = (permissions) => {
  const requiredPermissions = Array.isArray(permissions) ? permissions : [permissions];
  
  return (req, res, next) => {
    if (!req.user) {
      logger.warn('用户未认证');
      return res.status(401).json({
        success: false,
        message: '需要登录',
        code: 'AUTH_LOGIN_REQUIRED'
      });
    }

    const userPermissions = req.user.permissions || [];
    const hasAllPermissions = requiredPermissions.every(
      permission => userPermissions.includes(permission)
    );

    if (!hasAllPermissions) {
      logger.warn('用户权限不足:', {
        userPermissions,
        requiredPermissions
      });
      return res.status(403).json({
        success: false,
        message: '权限不足',
        code: 'AUTH_INSUFFICIENT_PERMISSION'
      });
    }

    next();
  };
};

/**
 * 会话验证中间件
 * 检查用户是否有活动会话
 */
const requireValidSession = async (req, res, next) => {
  if (!req.user) {
    logger.warn('用户未认证');
    return res.status(401).json({
      success: false,
      message: '需要登录',
      code: 'AUTH_LOGIN_REQUIRED'
    });
  }

  try {
    const sessionValid = await redisService.touchSession(req.user.id);
    if (!sessionValid) {
      logger.warn('会话已过期');
      return res.status(401).json({
        success: false,
        message: '会话已过期，请重新登录',
        code: 'AUTH_SESSION_EXPIRED'
      });
    }
    next();
  } catch (error) {
    logger.error('验证会话时发生错误:', error);
    return res.status(500).json({
      success: false,
      message: '验证会话时发生错误',
      code: 'AUTH_SESSION_ERROR'
    });
  }
};

/**
 * 验证用户是否为合作伙伴
 * 
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - Express下一个中间件函数
 */
const checkPartnerStatus = async (req, res, next) => {
  logger.info('调用checkPartnerStatus中间件');
  try {
    if (!req.user || !req.user.id) {
      logger.warn('未登录，无法验证合作伙伴身份');
      throw new AppError('请先登录', 401);
    }
    const userId = req.user.id;
    
    if (req.user.roles && req.user.roles.includes('partner')) {
      logger.info('用户拥有partner角色，验证通过');
      return next();
    }
    logger.warn('用户不是合作伙伴，拒绝访问');
    throw new AppError('您不是合作伙伴，无法访问此功能', 403);
  } catch (error) {
    logger.error('合作伙伴状态检查失败: ' + error.message);
    next(error);
  }
};

module.exports = {
  authenticateToken,
  optionalAuthenticate,
  checkRole,
  checkPermission,
  requireValidSession,
  checkPartnerStatus
}; 