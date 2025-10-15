/**
 * 管理员基础模块角色中间件
 * 注意：其他功能模块（如admin-invitations, admin-partners, admin-partner-applications）已有各自的角色中间件
 */

const { AppError } = require('../utils/admError');

/**
 * 验证用户是否具有管理员角色
 */
const verifyAdminRole = (req, res, next) => {
  try {
    const user = req.user;
    
    if (!user) {
      return next(new AppError('未授权访问', 401));
    }

    // 支持不同大小写的admin角色
    if (typeof user.role !== 'string' || user.role.toLowerCase() !== 'admin') {
      console.log(`【权限验证】用户角色不匹配，用户角色: ${user.role}，需要: admin`);
      return next(new AppError('需要管理员权限', 403));
    }

    next();
  } catch (error) {
    console.error('【权限验证】验证过程出错:', error);
    next(new AppError('角色验证失败', 500));
  }
};

module.exports = {
  verifyAdminRole
}; 