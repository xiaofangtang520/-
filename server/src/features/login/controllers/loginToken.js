/**
 * 令牌控制器 - 功能说明：
 * 
 * 1. 核心功能：
 *    - JWT令牌管理（专职）
 *    - 令牌刷新（高级功能）
 *    - 令牌验证（详细验证）
 * 
 * 2. 主要流程：
 *    - 刷新令牌处理
 *    - 访问令牌验证
 *    - 令牌撤销管理
 * 
 * 3. 安全特性：
 *    - 令牌有效性验证
 *    - 令牌过期处理
 *    - 令牌黑名单检查
 * 
 * 4. 职责分工：
 *    - 负责所有令牌详细管理功能
 *    - 提供比loginBasic更完整的令牌功能
 *    - 令牌相关异常的处理和响应
 */

const jwt = require('jsonwebtoken');
const { TokenError } = require('../utils/errors/loginErrors');
const { tokenService } = require('../services');
const LoginUser = require('../models/loginUserModel');
const logger = require('../utils/loginLogger').forModule('TOKEN');

/**
 * 令牌刷新处理
 * 
 * 使用刷新令牌获取新的访问令牌
 * 
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - Express下一个中间件函数
 * @returns {Promise<void>}
 */
const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      throw new TokenError('刷新令牌不能为空');
    }
    
    // 验证刷新令牌
    const decoded = await tokenService.verifyRefreshToken(refreshToken);
    
    // 获取用户信息
    const user = await LoginUser.findOne({ where: { id: decoded.userId } });
    
    if (!user) {
      throw new TokenError('找不到用户信息');
    }
    
    // 生成新的访问令牌
    const newAccessToken = await tokenService.generateAccessToken(user);
    
    res.status(200).json({
      success: true,
      accessToken: newAccessToken
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 令牌验证处理
 * 
 * 验证访问令牌的有效性
 * 
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - Express下一个中间件函数
 * @returns {Promise<void>}
 */
const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      throw new TokenError('访问令牌不能为空');
    }
    
    // 验证访问令牌
    const decoded = await tokenService.verifyAccessToken(token);
    
    // 获取用户信息
    const user = await LoginUser.findOne({ where: { id: decoded.userId } });
    
    if (!user) {
      throw new TokenError('找不到用户信息');
    }
    
    // 令牌有效，继续处理请求
    res.status(200).json({
      success: true,
      valid: true,
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * 撤销令牌处理
 */
const revokeToken = async (req, res, next) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      throw new TokenError('令牌不能为空');
    }
    
    // 撤销令牌
    await tokenService.revokeToken(token);
    
    res.status(200).json({
      success: true,
      message: '令牌已成功撤销'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  refreshToken,
  verifyToken,
  revokeToken
}; 