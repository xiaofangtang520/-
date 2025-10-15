/**
 * 登录服务实现
 * 
 * 提供用户登录、登出和账户管理的核心服务实现
 */

const bcrypt = require('bcrypt');
const { LoginError } = require('../utils/errors/loginErrors');
const tokenService = require('./loginToken'); // 直接导入，避免循环依赖
const logger = require('../utils/loginLogger').forModule('LOGIN_SERVICE');
const userModel = require('../models/loginUserModel');

// 用户认证服务
const authenticateUser = async (username, password) => {
  try {
    logger.info(`尝试认证用户: ${username}`);
    
    // 使用数据库查找用户
    const user = await userModel.findByUsername(username);
    if (!user) {
      logger.warn(`用户不存在: ${username}`);
      throw new LoginError('用户名或密码不正确', 401);
    }
    
    // 检查用户状态
    if (user.status !== 'active') {
      logger.warn(`用户状态无效: ${username}, 状态: ${user.status}`);
      throw new LoginError('账户已被禁用，请联系管理员', 403);
    }
    
    // 验证密码
    const passwordValid = await bcrypt.compare(password, user.password);
    if (!passwordValid) {
      logger.warn(`密码不正确: ${username}`);
      throw new LoginError('用户名或密码不正确', 401);
    }
    
    // 生成令牌
    const userData = {
      id: user.id,
      username: user.username,
      role: user.role
    };
    
    // 使用令牌服务生成tokenPair
    const tokens = await tokenService.generateTokenPair(userData);
    
    // 更新最后登录时间
    try {
      await userModel.update(user.id, { lastLoginAt: new Date() });
    } catch (updateError) {
      logger.warn(`更新最后登录时间失败: ${updateError.message}`);
      // 不阻止登录流程继续
    }
    
    logger.info(`用户认证成功: ${username}`);
    
    return {
      success: true,
      message: '登录成功',
      data: {
        user: userData,
        ...tokens
      }
    };
  } catch (error) {
    logger.error(`用户认证失败: ${error.message}`);
    throw error;
  }
};

// 用户登出服务
const logoutUser = async (userId, token) => {
  try {
    logger.info(`用户登出: ${userId}`);
    
    // 将令牌加入黑名单
    await tokenService.invalidateToken(token);
    
    logger.info(`用户登出成功: ${userId}`);
    return true;
  } catch (error) {
    logger.error(`用户登出失败: ${error.message}`);
    throw error;
  }
};

// 获取用户档案服务
const getUserProfile = async (userId) => {
  try {
    logger.info(`获取用户档案: ${userId}`);
    
    // 使用数据库查找用户
    const user = await userModel.findById(userId);
    if (!user) {
      logger.warn(`用户不存在: ID ${userId}`);
      throw new LoginError('用户不存在', 404);
    }
    
    // 返回用户信息（不含密码）
    const userData = {
      id: user.id,
      username: user.username,
      role: user.role,
      status: user.status,
      email: user.email,
      lastLoginAt: user.lastLoginAt
    };
    
    return userData;
  } catch (error) {
    logger.error(`获取用户档案失败: ${error.message}`);
    throw error;
  }
};

module.exports = {
  authenticateUser,
  logoutUser,
  getUserProfile
}; 