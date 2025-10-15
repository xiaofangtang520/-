/**
 * 登录控制器 - 功能说明：
 * 
 * 1. 核心功能：
 *    - 处理用户登录认证（主要入口）
 *    - 处理用户登出操作
 *    - 管理用户认证状态
 * 
 * 2. 主要流程：
 *    - 验证登录凭据
 *    - 生成用户令牌
 *    - 管理登录状态
 *    - 处理认证失败
 * 
 * 3. 安全特性：
 *    - 密码加密验证
 *    - 登录失败处理
 *    - 令牌管理
 * 
 * 4. 职责分工：
 *    - 作为登录认证主要入口点
 *    - 调用令牌服务生成认证令牌
 *    - 与其他控制器协作提供完整认证体系
 */

const bcrypt = require('bcryptjs');
const { TokenError } = require('../utils/loginError');
const { tokenService, mfaService } = require('../services');
const { verifyPassword } = require('../utils/loginPassword');
const { logToFile } = require('../models/loginUserModel');
const logger = require('../utils/loginLogger').forModule('AUTH');

// 导入用户模型
// const { User } = require('../../user/models'); // 禁止调用user模块
const LoginUser = require('../models/loginUserModel');
// const userBasic = require('../../user/models/queries/userBasic'); // 禁止调用user模块

/**
 * 用户登录处理
 * 
 * 验证用户凭据并颁发访问令牌
 * 
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - Express下一个中间件函数
 * @returns {Promise<void>}
 */
async function login(req, res, next) {
  logger.info('===== 登录接口开始 =====');
  logger.logRequest(req);
  
  try {
    const { username, password } = req.body;
    logger.debug(`参数验证: username=${username ? '有值' : '无'}, password=${password ? '有值' : '无'}`);
    
    // 验证请求参数
    if (!username || !password) {
      logger.warn('参数验证失败: 缺少用户名或密码');
      return res.status(400).json({ success: false, message: '请提供用户名和密码' });
    }
    
    logger.info('参数验证通过，准备查询用户');
    
    // 查找用户
    let user;
    try {
      logger.debug('通过username查找用户: ' + username);
      user = await LoginUser.findOne({ where: { username } });
      
      logger.debug('用户查询完成，结果: ' + (user ? '找到用户' : '未找到用户'));
    } catch (userFindErr) {
      logger.error('查找用户异常');
      logger.logError(userFindErr);
      
      return res.status(500).json({ 
        success: false, 
        message: '查找用户异常', 
        error: userFindErr.message,
        stack: userFindErr.stack
      });
    }
    
    if (!user) {
      logger.warn('用户不存在');
      return res.status(401).json({ success: false, message: '无效的凭据' });
    }
    
    logger.info('用户找到, ID: ' + user.id);
    
    // 验证密码
    let isPasswordValid = false;
    try {
      logger.debug('开始验证密码');
      isPasswordValid = await verifyPassword(password, user.password);
      logger.debug('密码校验结果: ' + isPasswordValid);
    } catch (passwordError) {
      logger.error('密码验证异常');
      logger.logError(passwordError);
      
      return res.status(500).json({ 
        success: false, 
        message: '密码验证异常', 
        error: passwordError.message,
        stack: passwordError.stack 
      });
    }
    
    if (!isPasswordValid) {
      logger.warn('密码错误');
      return res.status(401).json({ success: false, message: '无效的凭据' });
    }
    
    // 更新用户最后登录时间
    try {
      logger.debug('更新最后登录时间: ' + user.id);
      const updateResult = await LoginUser.update(
        user.id,
        { updated_at: new Date(), last_login_at: new Date() }
      );
      logger.debug('更新最后登录时间成功');
    } catch (updateLoginErr) {
      logger.warn('更新最后登录时间异常: ' + updateLoginErr.message);
      // 继续执行，不阻止登录
    }
    
    // 生成令牌对
    let accessToken, refreshToken;
    try {
      logger.info('生成令牌对');
      logger.debug('准备调用tokenService.generateTokenPair, 用户ID: ' + user.id);
      
      // 检查tokenService是否存在generateTokenPair方法
      if (!tokenService || typeof tokenService.generateTokenPair !== 'function') {
        logger.error('tokenService无效或缺少generateTokenPair方法');
        logger.debug('tokenService 内容:', JSON.stringify(tokenService));
        
        return res.status(500).json({ 
          success: false, 
          message: '令牌服务配置错误', 
          error: 'Token service misconfigured'
        });
      }
      
      const tokenResult = await tokenService.generateTokenPair(user);
      
      // 检查返回结果是否正确
      if (!tokenResult || !tokenResult.accessToken || !tokenResult.refreshToken) {
        logger.error('生成令牌结果无效:', tokenResult);
        return res.status(500).json({ 
          success: false, 
          message: '生成令牌失败:无效结果', 
          error: 'Invalid token generation result'
        });
      }
      
      accessToken = tokenResult.accessToken;
      refreshToken = tokenResult.refreshToken;
      logger.debug('令牌生成成功');
    } catch (tokenError) {
      logger.error('生成令牌异常');
      logger.logError(tokenError);
      
      return res.status(500).json({ 
        success: false, 
        message: '生成令牌失败', 
        error: tokenError.message,
        stack: tokenError.stack 
      });
    }
    
    // 记录用户登录
    logger.info(`用户 ${user.username} (ID: ${user.id}) 成功登录`);
    
    // 准备响应数据
    const responseData = {
      success: true,
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        role: user.role
      },
      message: '登录成功'
    };
    
    // 返回令牌
    logger.logResponse(200, responseData);
    res.status(200).json(responseData);
    logger.info('===== 登录接口结束 =====');
  } catch (error) {
    logger.error('登录过程中发生未知异常');
    logger.logError(error);
    
    // 返回更详细的错误信息，包括完整堆栈跟踪
    return res.status(500).json({
      success: false,
      message: error.message || '未知错误',
      stack: error.stack || '没有堆栈信息',
      code: error.code || 'NO_CODE',
      name: error.name || 'Error',
      details: JSON.stringify(error, Object.getOwnPropertyNames(error)),
      time: new Date().toISOString()
    });
  }
}

/**
 * 用户登出
 * 
 * 将用户的刷新令牌添加到黑名单
 * 
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - Express下一个中间件函数
 * @returns {Promise<void>}
 */
async function logout(req, res, next) {
  logger.info('===== 登出接口开始 =====');
  logger.logRequest(req);
  
  try {
    const refreshToken = req.body.refreshToken;
    
    if (!refreshToken) {
      logger.warn('登出请求缺少刷新令牌');
      return res.status(400).json({ 
        success: false, 
        message: '请提供刷新令牌' 
      });
    }
    
    // 将刷新令牌添加到黑名单
    try {
      logger.debug('尝试将令牌加入黑名单');
      await tokenService.blacklistToken(refreshToken);
      logger.debug('令牌已加入黑名单');
    } catch (error) {
      if (error instanceof TokenError) {
        logger.warn('令牌处理错误: ' + error.message);
        return res.status(400).json({ 
          success: false, 
          message: error.message 
        });
      }
      throw error;
    }
    
    // 记录用户登出
    if (req.user) {
      logger.info(`用户 ${req.user.username} (ID: ${req.user.id}) 登出`);
    }
    
    const responseData = {
      success: true,
      message: '登出成功'
    };
    
    logger.logResponse(200, responseData);
    res.status(200).json(responseData);
    logger.info('===== 登出接口结束 =====');
  } catch (error) {
    logger.error('登出过程中发生异常');
    logger.logError(error);
    next(error);
  }
}

module.exports = {
  login,
  logout
}; 