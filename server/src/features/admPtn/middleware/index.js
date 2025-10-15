/**
 * 管理员合作伙伴功能模块中间件索引 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 集中导出所有管理员合作伙伴相关中间件
 *    - 提供统一的中间件访问接口
 * 
 * 2. 包含的中间件:
 *    - admPtnPartner: 合作伙伴相关中间件
 *    - admPtnRole: 角色权限中间件
 */

'use strict';

// 安全导入函数
const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    console.error(`导入模块 ${modulePath} 失败:`, error.message);
    return {}; // 返回空对象，避免解构赋值报错
  }
};

// 导入中间件
const admPtnPartner = safeRequire('./admPtnPartner');
const admPtnRole = safeRequire('./admPtnRole');

// 验证管理员角色的中间件
const verifyAdminRole = (req, res, next) => {
  // 检查用户是否存在且角色是管理员
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: '需要登录'
    });
  }
  
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: '需要管理员权限'
    });
  }
  
  next();
};

try {
  module.exports = {
    // 合作伙伴相关中间件
    ...admPtnPartner,
    
    // 角色权限中间件
    ...admPtnRole,
    
    // 角色验证中间件
    verifyAdminRole: admPtnRole.verifyAdminRole || verifyAdminRole,
    
    // 确保中间件兼容性
    verifyRole: (role) => (req, res, next) => {
      if (!req.user || req.user.role !== role) {
        return res.status(403).json({
          success: false,
          message: `需要${role}角色权限`
        });
      }
      next();
    }
  }; 
} catch (error) {
  console.error('管理员合作伙伴中间件加载失败:', error);
  throw error;
} 