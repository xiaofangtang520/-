const { UserInvitationCode, User, InvitationRecord } = require('../models');
const { AppError, catchAsync } = require('../utils/admInvError');
const { Op } = require('sequelize');

/**
 * 获取邀请码列表
 */
const getInvitationCodes = catchAsync(async (req, res, next) => {
  const { page = 1, pageSize = 10, status, query } = req.query;
  const offset = (page - 1) * pageSize;
  
  console.log('后端收到获取邀请码列表请求，参数:', { page, pageSize, status, query });

  // 构建查询条件
  const whereClause = {};
  if (status === 'used') whereClause.used = true;
  if (status === 'unused') whereClause.used = false;

  // 添加搜索功能
  if (query) {
    whereClause[Op.or] = [
      { invitation_code: { [Op.like]: `%${query}%` } }
    ];
  }

  try {
    // 构建用户搜索条件
    const includeOptions = [{
      model: User,
      as: 'user',
      attributes: ['id', 'username', 'email'],
      required: false
    }];

    // 如果搜索参数存在并且需要搜索用户名
    if (query) {
      includeOptions[0].where = {
        [Op.or]: [
          { username: { [Op.like]: `%${query}%` } },
          { email: { [Op.like]: `%${query}%` } }
        ]
      };
    }

    const { count, rows } = await UserInvitationCode.findAndCountAll({
      where: whereClause,
      limit: parseInt(pageSize),
      offset: parseInt(offset),
      include: includeOptions,
      order: [['created_at', 'DESC']]
    });
    
    console.log('查询到的邀请码数量:', count);
    
    // 查询每个邀请码的使用次数
    const invitationItems = await Promise.all(rows.map(async (code) => {
      const plainCode = code.get({ plain: true });
      
      // 查询基于用户ID的邀请记录数量（如果有用户关联）
      let usedCount = 0;
      if (plainCode.user && plainCode.user.id) {
        usedCount = await InvitationRecord.count({
          where: { inviter_id: plainCode.user.id }
        });
      }
      
      return {
        id: plainCode.user_id,
        invitation_code: plainCode.invitation_code,
        user: plainCode.user ? {
          id: plainCode.user.id,
          username: plainCode.user.username
        } : null,
        usedCount: usedCount,
        created_at: plainCode.created_at
      };
    }));
    
    const response = {
      success: true,
      data: {
        items: invitationItems,
        total: count
      }
    };
    
    console.log('后端返回邀请码列表响应:', response);
    
    return res.status(200).json(response);
  } catch (error) {
    console.error('获取邀请码列表出错:', error);
    return next(new AppError('获取邀请码列表失败', 500));
  }
});

module.exports = {
  getInvitationCodes
}; 