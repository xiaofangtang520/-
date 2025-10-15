/**
 * 用户邀请功能模块
 * 处理用户邀请码和邀请关系
 */
const { User, InvitationCode, sequelize } = require('../../models/index');

/**
 * 用户邀请功能
 */
const invitationBase = {
  /**
   * 查找用户及其邀请信息
   * @param {string} userId - 用户ID
   * @returns {Promise<Object|null>} 用户对象及关联信息
   */
  async findUserWithInvitationInfo(userId) {
    return await User.findByPk(userId, {
      include: [
        {
          model: InvitationCode,
          as: 'registrationCode'
        },
        {
          model: User,
          as: 'invitedBy'
        },
        {
          model: User,
          as: 'invitedUsers'
        },
        {
          model: InvitationCode,
          as: 'createdInvitationCodes'
        }
      ]
    });
  },

  /**
   * 获取用户的邀请统计
   * @param {string} userId - 用户ID
   * @returns {Promise<Object>} 邀请统计信息
   */
  async getUserInvitationStats(userId) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error('用户不存在');
    }

    // 获取用户创建的所有邀请码
    const invitationCodes = await InvitationCode.findAll({
      where: { createdById: userId }
    });

    // 获取用户直接邀请的用户数量
    const invitedUsersCount = await User.count({
      where: { invitedById: userId }
    });

    // 统计不同状态的邀请码数量
    const activeCodesCount = invitationCodes.filter(code => code.status === 'active').length;
    const usedCodesCount = invitationCodes.filter(code => code.status === 'used').length;
    const expiredCodesCount = invitationCodes.filter(code => code.status === 'expired').length;

    // 计算使用率
    const totalCodes = invitationCodes.length;
    const usageRate = totalCodes > 0 ? (usedCodesCount / totalCodes) * 100 : 0;

    return {
      totalInvitationCodes: totalCodes,
      activeCodesCount,
      usedCodesCount,
      expiredCodesCount,
      invitedUsersCount,
      usageRate: parseFloat(usageRate.toFixed(2))
    };
  },

  /**
   * 使用邀请码注册用户
   * @param {Object} userData - 用户数据
   * @param {string} invitationCode - 邀请码
   * @returns {Promise<Object>} 新创建的用户
   * @throws {Error} 如果邀请码无效或用户创建失败
   */
  async registerUserWithInvitation(userData, invitationCode) {
    // 启动事务
    const transaction = await sequelize.transaction();

    try {
      // 查找并锁定邀请码
      const codeRecord = await InvitationCode.findOne({
        where: { 
          code: invitationCode,
          status: 'active'
        },
        lock: transaction.LOCK.UPDATE,
        transaction
      });

      if (!codeRecord) {
        throw new Error('无效的邀请码');
      }

      // 检查邀请码是否过期
      if (codeRecord.expiresAt && new Date() > codeRecord.expiresAt) {
        // 更新邀请码状态为已过期
        codeRecord.status = 'expired';
        await codeRecord.save({ transaction });
        throw new Error('邀请码已过期');
      }

      // 检查使用次数是否达到上限
      if (codeRecord.usageCount >= codeRecord.usageLimit) {
        // 更新邀请码状态为已使用
        codeRecord.status = 'used';
        await codeRecord.save({ transaction });
        throw new Error('邀请码已达到使用上限');
      }

      // 创建用户
      const newUser = await User.create({
        ...userData,
        invitationCodeId: codeRecord.id,
        invitedById: codeRecord.createdById
      }, { transaction });

      // 更新邀请码状态
      codeRecord.usageCount += 1;
      if (codeRecord.usageCount >= codeRecord.usageLimit) {
        codeRecord.status = 'used';
      }
      await codeRecord.save({ transaction });

      // 提交事务
      await transaction.commit();
      return newUser;
    } catch (error) {
      // 回滚事务
      await transaction.rollback();
      throw error;
    }
  }
};

// 导出模块
module.exports = invitationBase; 