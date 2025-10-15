/**
 * 合作伙伴状态控制器
 * 专门用于查询用户是否为合作伙伴的简单接口
 */
const { catchAsync, AppError } = require('../utils/ptnStError');
const { Op } = require('sequelize');
const { User, PartnerApplication } = require('../models');

/**
 * 检查用户是否为合作伙伴
 * 直接从令牌中读取is_partner状态
 */
const isPartner = catchAsync(async (req, res, next) => {
  const user = req.user;
  
  if (!user || !user.id) {
    return next(new AppError('用户未登录', 401));
  }

  console.log(`【合作伙伴状态】用户ID: ${user.id}, 令牌包含信息:`, user);
  
  // 直接从令牌中读取is_partner字段
  const isPartnerStatus = Boolean(user.is_partner);
  
  console.log(`【合作伙伴状态】用户ID: ${user.id}, is_partner: ${isPartnerStatus}`);
  
  // 返回简单响应
  res.status(200).json({
    isPartner: isPartnerStatus
  });
});

/**
 * 检查当前用户的合作伙伴状态
 * @param {Object} req - 请求对象
 * @param {Object} res - 响应对象
 * @param {Function} next - 下一个中间件
 */
const checkPartnerStatus = async (req, res, next) => {
  try {
    console.log('【合作伙伴状态控制器】检查合作伙伴状态');
    const userId = req.user.id;
    
    if (!userId) {
      return next(new AppError('用户未登录', 401));
    }

    // 查询用户详情
    const user = await User.findByPk(userId);
    if (!user) {
      return next(new AppError('用户不存在', 404));
    }

    // 检查用户是否已经是合作伙伴
    if (user.is_partner) {
      console.log('【合作伙伴状态控制器】用户已是合作伙伴');
      
      // 查询用户的应用
      const applications = await PartnerApplication.findAll({
        where: { user_id: userId }
      });
      
      return res.status(200).json({
        status: 'success',
        data: {
          isPartner: true,
          applications: applications.length,
          partnerSince: user.partner_since || user.updated_at
        }
      });
    }

    // 如果不是合作伙伴，查询是否有待审核的申请
    const pendingApplication = await PartnerApplication.findOne({
      where: {
        user_id: userId,
        status: 'pending'
      }
    });

    if (pendingApplication) {
      console.log('【合作伙伴状态控制器】用户有待审核的申请');
      return res.status(200).json({
        status: 'success',
        data: {
          isPartner: false,
          hasPendingApplication: true,
          applicationDate: pendingApplication.created_at
        }
      });
    }

    // 用户不是合作伙伴且没有待审核申请
    console.log('【合作伙伴状态控制器】用户不是合作伙伴且没有待审核申请');
    return res.status(200).json({
      status: 'success',
      data: {
        isPartner: false,
        hasPendingApplication: false
      }
    });
  } catch (error) {
    console.error('【合作伙伴状态控制器】检查合作伙伴状态时出错:', error);
    return next(new AppError('检查合作伙伴状态时出错', 500));
  }
};

module.exports = {
  isPartner,
  checkPartnerStatus
}; 