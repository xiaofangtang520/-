const { User } = require('../models');
const { AppError } = require('../utils/ptnMgtError');

/**
 * 检查用户的合作伙伴状态
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - Express下一个中间件函数
 */
const checkPartnerStatus = async (req, res, next) => {
  try {
    console.log('【合作伙伴状态控制器】检查用户合作伙伴状态');
    console.log('【合作伙伴状态控制器】用户ID:', req.user.id);

    if (!req.user || !req.user.id) {
      console.log('【合作伙伴状态控制器】用户未登录');
      return next(new AppError('请先登录', 401));
    }

    // 查询用户信息
    const user = await User.findByPk(req.user.id);
    console.log('【合作伙伴状态控制器】查询到用户:', user ? user.id : 'null');

    if (!user) {
      console.log('【合作伙伴状态控制器】用户不存在');
      return next(new AppError('用户不存在', 404));
    }

    // 检查用户的合作伙伴状态
    const isPartner = user.is_partner === true;
    console.log('【合作伙伴状态控制器】用户合作伙伴状态:', isPartner);

    // 响应用户的合作伙伴状态信息
    res.status(200).json({
      success: true,
      isPartner,
      partnerCode: user.partner_code || null,
      partnerNickname: user.partner_nickname || null
    });
  } catch (error) {
    console.error('【合作伙伴状态控制器】检查合作伙伴状态时发生错误:', error);
    next(error);
  }
};

module.exports = {
  checkPartnerStatus
}; 