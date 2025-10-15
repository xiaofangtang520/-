const { InvUserCode, InvitationRecord, User } = require('../models');
const invError = require('../utils/invErrHandler');
const { sequelize } = require('../models');
const { QueryTypes } = require('sequelize');

// 使用原生SQL查询注册信息表
const getUserRegistrationInfo = async (userId) => {
  try {
    const registrationInfo = await sequelize.query(
      `SELECT * FROM user_registration_info WHERE user_id = :userId LIMIT 1`,
      {
        replacements: { userId },
        type: QueryTypes.SELECT
      }
    );
    return registrationInfo[0] || null;
  } catch (error) {
    console.error('获取用户注册信息失败:', error);
    return null;
  }
};

/**
 * 验证邀请码
 */
const verifyInvitationCode = invError.catchAsync(async (req, res, next) => {
  const code = req.params.code || req.body.code;

  if (!code) {
    return res.status(200).json({
      success: false,
      message: '邀请码不能为空'
    });
  }

  try {
    // 检查user_invitation_codes表
    const userInvitationCode = await InvUserCode.findOne({
      where: { invitation_code: code }
    });

    // 如果邀请码不存在
    if (!userInvitationCode) {
      return res.status(200).json({
        success: false,
        message: '无效的邀请码'
      });
    }

    // 返回验证成功响应
    return res.status(200).json({
      success: true,
      data: {
        valid: true,
        invitationCode: {
          userId: userInvitationCode.user_id,
          code: userInvitationCode.invitation_code
        }
      }
    });
  } catch (error) {
    console.error('验证邀请码时出错:', error);
    return res.status(200).json({
      success: false,
      message: '验证邀请码失败'
    });
  }
});

/**
 * 获取用户邀请记录
 * 返回当前用户邀请的所有用户记录，包含昵称、注册时间和设备信息
 */
const getInvitationRecords = invError.catchAsync(async (req, res, next) => {
  console.log('获取邀请记录请求收到');
  console.log('当前用户信息:', req.user);
  console.log('请求查询参数:', req.query);

  // 需要身份验证
  if (!req.user) {
    console.log('未检测到用户信息，返回401错误');
    return res.status(200).json({
      success: false,
      message: '需要登录才能查看邀请记录'
    });
  }

  // 兼容limit和pageSize参数
  const { page = 1, limit, pageSize } = req.query;
  const actualPageSize = parseInt(pageSize || limit || 10);
  const offset = (parseInt(page) - 1) * actualPageSize;

  console.log(`查询参数: page=${page}, pageSize=${actualPageSize}, userId=${req.user.id}`);

  try {
    // 直接查询用户作为邀请人的所有邀请记录
    const invitationRecords = await InvitationRecord.findAndCountAll({
      where: { inviter_id: req.user.id },
      limit: actualPageSize,
      offset: offset,
      order: [['invitation_time', 'DESC']]
    });

    // 3. 获取被邀请用户的详细信息
    const recordsWithDetails = await Promise.all(
      invitationRecords.rows.map(async (record) => {
        // 获取用户信息，明确指定只查询存在的字段
        const invitee = await User.findByPk(record.invited_id, {
          attributes: ['id', 'username', 'email', 'created_at', 'updated_at']
        });

        // 使用注册信息表获取设备信息
        const registrationInfo = await getUserRegistrationInfo(record.invited_id);

        return {
          id: record.id,
          inviteeName: invitee?.username || '未知用户',
          inviteeEmail: invitee?.email || '',
          registeredAt: record.invitation_time,
          status: 'registered', // 默认状态，根据实际情况可以优化
          deviceInfo: registrationInfo?.user_agent || '未知设备',
          device: registrationInfo?.device || '未知设备类型'
        };
      })
    );

    return res.status(200).json({
      success: true,
      records: recordsWithDetails,
      total: invitationRecords.count,
      page: parseInt(page),
      pageSize: actualPageSize
    });
  } catch (error) {
    console.error('获取邀请记录失败:', error);
    return res.status(200).json({
      success: false,
      message: '获取邀请记录失败'
    });
  }
});

module.exports = {
  verifyInvitationCode,
  getInvitationRecords
}; 