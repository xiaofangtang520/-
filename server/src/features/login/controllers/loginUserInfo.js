/**
 * 用户信息控制器 - 功能说明：
 * 
 * 1. 核心功能：
 *    - 获取当前认证用户信息
 *    - 提供用户数据接口
 *    - 过滤用户敏感信息
 * 
 * 2. 主要流程：
 *    - 从认证中间件获取用户ID
 *    - 查询用户详细信息
 *    - 返回格式化的用户信息
 * 
 * 3. 安全特性：
 *    - 认证状态验证
 *    - 敏感信息过滤
 *    - 数据访问控制
 * 
 * 4. 职责分工：
 *    - 专注用户信息处理
 *    - 不处理认证逻辑，由loginAuth负责
 *    - 不处理令牌验证，由loginToken负责
 */

/**
 * 用户信息控制器
 * 处理获取当前用户信息功能
 */

const logger = require('../utils/loginLogger').forModule('USERINFO');
const LoginUser = require('../models/loginUserModel');

/**
 * 获取当前用户信息
 * 返回当前认证用户的详细信息
 * 
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - Express下一个中间件函数
 */
async function getUserInfo(req, res, next) {
  try {
    // 登录鉴权中间件应该已设置req.user
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: '未经授权',
        error: 'UNAUTHORIZED'
      });
    }

    // 记录请求信息
    logger.debug(`获取用户信息: 用户ID=${req.user.id}`);
    
    // 从数据库获取用户信息
    const user = await LoginUser.findById(req.user.id);
    
    if (!user) {
      logger.warn(`未找到用户: ID=${req.user.id}`);
      return res.status(404).json({
        success: false,
        message: '用户不存在',
        error: 'USER_NOT_FOUND'
      });
    }

    logger.debug(`成功获取用户信息: ${user.username}`);
    
    // 返回用户信息，排除敏感字段
    return res.status(200).json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    logger.error('获取用户信息失败:', error);
    return res.status(500).json({
      success: false,
      message: '获取用户信息时发生错误',
      error: process.env.NODE_ENV === 'development' ? error.message : '服务器错误'
    });
  }
}

module.exports = {
  getUserInfo
}; 