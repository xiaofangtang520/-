/**
 * 管理员邀请模块角色中间件
 */

const { AppError } = require('../utils/admInvErrorHandler');

/**
 * 验证用户是否具有管理员角色
 */
const verifyAdminRole = (req, res, next) => {
  try {
    const user = req.user;
    
    if (!user) {
      return next(new AppError('未授权访问', 401));
    }

    // 修改角色验证逻辑，使其大小写不敏感
    const userRole = user.role ? user.role.toUpperCase() : '';
    
    if (userRole !== 'ADMIN') {
      console.log(`【角色验证失败】用户角色: ${user.role}, 需要角色: ADMIN`);
      return next(new AppError('需要管理员权限', 403));
    }

    console.log(`【角色验证成功】用户: ${user.username}, 角色: ${user.role}`);
    next();
  } catch (error) {
    console.error('【角色验证】验证过程出错:', error);
    next(new AppError('角色验证失败', 500));
  }
};

module.exports = {
  verifyAdminRole
}; 