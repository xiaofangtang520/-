/**
 * 用户资料查询模块
 * 处理用户详细资料的查询和更新
 */
const { User, UserProfile, sequelize } = require('../../models/index');

/**
 * 用户资料查询功能
 */
const profileBase = {
  /**
   * 获取用户资料
   * @param {number} userId - 用户ID
   * @returns {Promise<Object|null>} 用户资料对象，不存在时返回null
   */
  async getUserProfile(userId) {
    try {
      return await UserProfile.findOne({
        where: { userId }
      });
    } catch (error) {
      console.error('查询用户资料失败:', error);
      throw error;
    }
  },

  /**
   * 获取用户及其详细资料
   * @param {number} userId - 用户ID
   * @returns {Promise<Object>} 包含用户基本信息和详细资料的对象
   * @throws {Error} 用户不存在时抛出错误
   */
  async getUserWithProfile(userId) {
    const user = await User.findByPk(userId, {
      include: [{
        model: UserProfile,
        as: 'profile'
      }]
    });
    
    if (!user) {
      throw new Error('用户不存在');
    }
    
    return user;
  },

  /**
   * 创建或更新用户资料
   * @param {number} userId - 用户ID
   * @param {Object} profileData - 用户资料数据
   * @returns {Promise<Object>} 创建或更新后的用户资料
   */
  async upsertUserProfile(userId, profileData) {
    // 验证用户是否存在
    const userExists = await User.findByPk(userId);
    if (!userExists) {
      throw new Error('用户不存在');
    }
    
    // 使用事务确保数据一致性
    const transaction = await sequelize.transaction();
    
    try {
      const [profile, created] = await UserProfile.findOrCreate({
        where: { userId },
        defaults: {
          userId,
          ...profileData
        },
        transaction
      });
      
      // 如果是更新操作
      if (!created) {
        await profile.update(profileData, { transaction });
      }
      
      await transaction.commit();
      return profile;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  /**
   * 删除用户资料
   * @param {number} userId - 用户ID
   * @returns {Promise<boolean>} 删除成功返回true，资料不存在返回false
   */
  async deleteUserProfile(userId) {
    const deleted = await UserProfile.destroy({
      where: { userId }
    });
    
    return deleted > 0;
  },

  /**
   * 批量获取用户资料
   * @param {number[]} userIds - 用户ID数组
   * @returns {Promise<Object[]>} 用户资料数组
   */
  async getBatchUserProfiles(userIds) {
    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return [];
    }
    
    return await UserProfile.findAll({
      where: {
        userId: userIds
      }
    });
  }
};

// 导出模块
module.exports = profileBase; 