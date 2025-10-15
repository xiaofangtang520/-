const { InvUserCode, InvitationRecord } = require('../models');
const invError = require('../utils/invErrHandler');
const { sequelize } = require('../models');

/**
 * 获取用户邀请码
 * @route GET /api/invitation/code
 */
const getUserInvitationCode = invError.catchAsync(async (req, res, next) => {
  // 需要身份验证
  const userId = req.user?.id;
  if (!userId) {
    return res.status(200).json({
      success: false,
      message: '需要登录才能获取邀请码'
    });
  }

  try {
    // 查询用户邀请码
    const userInvitationCode = await InvUserCode.findOne({
      where: { user_id: userId },
      attributes: ['invitation_code', 'invitation_count', 'created_at']
    });

    // 如果没有邀请码
    if (!userInvitationCode) {
      return res.status(200).json({
        success: true,
        invitationCode: null
      });
    }

    // 返回邀请码
    return res.status(200).json({
      success: true,
      invitationCode: {
        invitation_code: userInvitationCode.invitation_code,
        invitation_count: userInvitationCode.invitation_count,
        created_at: userInvitationCode.created_at
      }
    });
  } catch (error) {
    console.error('获取用户邀请码失败:', error);
    return res.status(200).json({
      success: false,
      message: '获取用户邀请码失败'
    });
  }
});

/**
 * 获取邀请统计
 * @route GET /api/invitation/code/stats
 */
const getInvitationStats = invError.catchAsync(async (req, res, next) => {
  // 需要身份验证
  const userId = req.user?.id;
  if (!userId) {
    return res.status(200).json({
      success: false,
      message: '需要登录才能获取邀请统计'
    });
  }

  try {
    // 查询用户邀请码
    const userInvitationCode = await InvUserCode.findOne({
      where: { user_id: userId },
      attributes: ['invitation_code']
    });

    // 计算成功邀请数量
    const invitedCount = await InvitationRecord.count({
      where: { inviter_id: userId }
    });

    // 如果没有邀请码，返回默认值
    if (!userInvitationCode) {
      return res.status(200).json({
        success: true,
        data: {
          total: 0,
          used: 0,
          unused: 0,
          invitationCode: ''
        }
      });
    }

    // 返回邀请统计
    return res.status(200).json({
      success: true,
      data: {
        total: invitedCount,
        used: invitedCount,
        unused: 0, // 本系统没有邀请码限制，所以未使用为0
        invitationCode: userInvitationCode.invitation_code
      }
    });
  } catch (error) {
    console.error('获取邀请统计失败:', error);
    return res.status(200).json({
      success: false,
      message: '获取邀请统计失败'
    });
  }
});

module.exports = {
  getUserInvitationCode,
  getInvitationStats
}; 