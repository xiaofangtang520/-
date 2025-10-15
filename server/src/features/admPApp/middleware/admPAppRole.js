/**
 * 管理员合作伙伴申请模块角色中间件
 */

const { AppError } = require('../utils/admPAppError');

/**
 * 验证用户具有管理员角色的中间件
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - Express下一个中间件函数
 */
const verifyAdminRole = (req, res, next) => {
  try {
    // 确保用户对象存在
    if (!req.user) {
      return next(new AppError('未授权访问，请先登录', 401));
    }

    // 检查用户角色是否为管理员(不区分大小写)
    const hasAdminRole = req.user.roles && 
                         req.user.roles.some(role => 
                           typeof role === 'string' && 
                           role.toLowerCase() === 'admin'
                         );

    if (!hasAdminRole) {
      return next(new AppError('您没有管理员权限', 403));
    }

    // 授权通过，继续下一个中间件
    next();
  } catch (error) {
    console.error('角色验证失败:', error);
    next(new AppError('角色验证过程中发生错误', 500));
  }
};

module.exports = {
  verifyAdminRole
}; 