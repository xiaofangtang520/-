const { models: { User, UserProfile, LoginRecord, userModels }, cache: userCache } = require('../');
const bcrypt = require('bcrypt');

/**
 * 根据ID获取用户信息
 * @param {number|string} userId 用户ID
 * @param {boolean} useCache 是否使用缓存
 * @returns {Promise<Object|null>} 用户信息或null
 */
const getUserById = async (userId, useCache = true) => {
  if (!userId) {
    console.error('getUserById: 未提供有效的userId');
    return null;
  }

  try {
    // 如果启用缓存，先尝试从缓存获取
    if (useCache) {
      const cachedUser = userCache.getUserFromCache(userId);
      if (cachedUser) {
        return cachedUser;
      }
    }
    
    // 从数据库获取
    try {
      const user = await User.findByPk(userId, {
        include: [{
          model: UserProfile,
          as: 'profile',
          attributes: ['nickname', 'bio', 'avatar', 'phone']
        }],
        attributes: ['id', 'username', 'email', 'createdAt', 'updatedAt', 'role', 'is_partner']
      });
      
      if (!user) {
        console.log(`未找到用户 (ID: ${userId})`);
        return null;
      }
      
      // 如果找到用户且启用缓存，将用户信息存入缓存
      const userData = user.get({ plain: true });
      if (useCache) {
        userCache.setUserInCache(userId, userData);
      }
      
      return userData;
    } catch (error) {
      console.error(`数据库查询用户信息失败 (ID: ${userId}):`, error);
      return null;
    }
  } catch (error) {
    console.error(`获取用户信息失败 (ID: ${userId}):`, error);
    return null;
  }
};

/**
 * 更新用户信息
 * @param {number|string} userId 用户ID
 * @param {Object} updateData 更新数据
 * @returns {Promise<Object|null>} 更新后的用户信息或null
 */
const updateUser = async (userId, updateData) => {
  try {
    // 查找用户
    const user = await User.findByPk(userId);
    
    if (!user) {
      return null;
    }
    
    // 更新用户信息
    await user.update(updateData);
    
    // 使缓存失效
    userCache.invalidateUserCache(userId);
    
    return user.get({ plain: true });
  } catch (error) {
    console.error(`更新用户信息失败 (ID: ${userId}):`, error);
    throw new Error('更新用户信息失败');
  }
};

/**
 * 获取用户资料
 * @param {number|string} userId 用户ID
 * @returns {Promise<Object>} 用户资料
 */
const getUserProfile = async (userId) => {
  try {
    let profile = await UserProfile.findOne({
      where: { user_id: userId }
    });

    if (!profile) {
      profile = await UserProfile.create({
        user_id: userId,
        nickname: '',
        bio: '',
        avatar: null,
        phone: null
      });
    }

    // 转换为普通对象
    const profileData = profile.get({ plain: true });
    
    // 添加前端需要的username字段，映射自nickname
    profileData.username = profileData.nickname;
    
    return profileData;
  } catch (error) {
    console.error(`获取用户资料失败 (ID: ${userId}):`, error);
    throw new Error('获取用户资料失败');
  }
};

/**
 * 获取用户统计数据
 * @param {number|string} userId 用户ID
 * @returns {Promise<Object>} 用户统计数据
 */
const getUserStats = async (userId) => {
  try {
    // 这里应该从数据库获取实际数据，这只是示例
    return {
      invitedUsers: 5,
      noticesCount: 3,
      partnerStatus: false
    };
  } catch (error) {
    console.error(`获取用户统计失败 (ID: ${userId}):`, error);
    throw new Error('获取用户统计失败');
  }
};

/**
 * 根据ID查找用户
 * @param {number} id - 用户ID
 * @returns {Promise<object>} 用户对象
 */
const findUserById = async (id) => {
  try {
    return await userModels.User.findByPk(id, {
      include: [{ model: userModels.UserProfile, as: 'profile' }]
    });
  } catch (error) {
    console.error('查找用户失败:', error);
    throw new Error('查找用户失败');
  }
};

/**
 * 根据用户名查找用户
 * @param {string} username - 用户名
 * @returns {Promise<object>} 用户对象
 */
const findUserByUsername = async (username) => {
  try {
    return await userModels.User.findOne({
      where: { username },
      include: [{ model: userModels.UserProfile, as: 'profile' }]
    });
  } catch (error) {
    console.error('通过用户名查找用户失败:', error);
    throw new Error('查找用户失败');
  }
};

/**
 * 创建新用户
 * @param {object} userData - 用户数据
 * @returns {Promise<object>} 创建的用户对象
 */
const createUser = async (userData) => {
  try {
    // 创建用户
    const user = await userModels.User.create(userData);
    
    // 创建用户资料
    await userModels.UserProfile.create({
      user_id: user.id,
      nickname: userData.nickname || userData.username
    });
    
    return user;
  } catch (error) {
    console.error('创建用户失败:', error);
    throw new Error('创建用户失败: ' + error.message);
  }
};

/**
 * 更新用户资料
 * @param {number} userId - 用户ID
 * @param {object} profileData - 资料数据
 * @returns {Promise<object>} 更新后的资料
 */
const updateUserProfile = async (userId, profileData) => {
  try {
    // 查找用户资料
    let profile = await userModels.UserProfile.findOne({
      where: { user_id: userId }
    });
    
    // 如果不存在则创建
    if (!profile) {
      profile = await userModels.UserProfile.create({
        user_id: userId,
        ...profileData
      });
      return profile;
    }
    
    // 更新资料
    await profile.update(profileData);
    return profile;
  } catch (error) {
    console.error('更新用户资料失败:', error);
    throw new Error('更新用户资料失败');
  }
};

/**
 * 更改密码
 * @param {number} userId - 用户ID
 * @param {string} oldPassword - 旧密码
 * @param {string} newPassword - 新密码
 * @returns {Promise<boolean>} 是否成功
 */
const changePassword = async (userId, oldPassword, newPassword) => {
  try {
    const user = await userModels.User.findByPk(userId);
    if (!user) {
      throw new Error('用户不存在');
    }
    
    // 验证旧密码
    const isMatch = await user.checkPassword(oldPassword);
    if (!isMatch) {
      throw new Error('当前密码不正确');
    }
    
    // 加密新密码
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    
    // 更新密码
    await user.update({ password: hashedPassword });
    return true;
  } catch (error) {
    console.error('更改密码失败:', error);
    throw error;
  }
};

module.exports = {
  getUserById,
  updateUser,
  getUserProfile,
  getUserStats,
  findUserById,
  findUserByUsername,
  createUser,
  updateUserProfile,
  changePassword
}; 