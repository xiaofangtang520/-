const jwt = require('jsonwebtoken');
const config = require('../../../config');

/**
 * 管理模块专用的令牌验证中间件
 * 验证请求中的JWT令牌，并将用户信息附加到request对象
 */
const authenticateToken = (req, res, next) => {
  try {
    // 获取Authorization头
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN格式
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: '未提供身份验证令牌',
        code: 'ADMIN_AUTH_TOKEN_MISSING'
      });
    }
    
    // 验证令牌
    try {
      const decoded = jwt.verify(token, config.jwt.accessTokenSecret);
      
      // 将解码后的用户信息附加到request对象
      req.user = decoded;
      
      // 管理模块要求用户必须有管理员角色
      if (decoded.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: '需要管理员权限',
          code: 'ADMIN_AUTH_ADMIN_REQUIRED'
        });
      }
      
      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: '访问令牌无效或已过期',
        code: 'ADMIN_AUTH_TOKEN_INVALID'
      });
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: '验证身份时发生错误',
      code: 'ADMIN_AUTH_ERROR'
    });
  }
};

/**
 * 验证管理员权限级别
 * @param {string|string[]} permissions - 需要的权限或权限数组
 */
const checkAdminPermission = (permissions) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: '用户未认证',
          code: 'ADMIN_AUTH_USER_NOT_AUTHENTICATED'
        });
      }
      
      // 在实际应用中，这里可能需要从数据库中获取管理员的具体权限
      // 这里简化处理，假设权限在JWT令牌的permissions字段中
      const userPermissions = req.user.permissions || [];
      const requiredPermissions = Array.isArray(permissions) ? permissions : [permissions];
      
      const hasPermission = requiredPermissions.every(perm => 
        userPermissions.includes(perm)
      );
      
      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          message: '管理员权限不足',
          code: 'ADMIN_AUTH_PERMISSION_DENIED'
        });
      }
      
      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: '验证管理员权限时发生错误',
        code: 'ADMIN_AUTH_ERROR'
      });
    }
  };
};

module.exports = {
  authenticateToken,
  checkAdminPermission
}; 