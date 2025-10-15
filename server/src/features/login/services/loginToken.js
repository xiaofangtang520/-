/**
 * 令牌服务
 * 
 * 负责JWT令牌的生成、验证和刷新
 */

const jwt = require('jsonwebtoken');
const { TokenError, TokenExpiredError } = require('../utils/errors/loginErrors');
const logger = require('../utils/loginLogger').forModule('SERVICE_TOKEN');
const config = require('../config');

class TokenService {
  constructor() {
    // 统一使用JWT配置
    this.config = config.jwt;
    this.db = require('../utils/loginDatabase');
    this.refreshTokenExpiry = this.config.refreshToken?.expiresIn || 604800; // 7天 = 7*24*60*60秒
    
    logger.info('TokenService已初始化', { 
      algorithm: this.config.algorithm,
      issuer: this.config.issuer,
      tokenExpiry: this.config.accessToken.expiresIn
    });
  }

  /**
   * 生成访问令牌
   * @param {Object} user 用户信息
   * @returns {string} JWT访问令牌
   */
  async generateAccessToken(user) {
    try {
      logger.debug('开始生成访问令牌，用户:', user.id);
      const payload = {
        userId: user.id, // 使用统一的userId属性
        username: user.username || user.name || 'user',
        role: user.role || 'user',
        type: 'access'
      };

      return jwt.sign(
        payload,
        this.config.accessToken.secret,
        {
          expiresIn: this.config.accessToken.expiresIn,
          algorithm: this.config.algorithm,
          issuer: this.config.issuer
        }
      );
    } catch (error) {
      logger.error('生成访问令牌失败:', error);
      throw new TokenError('生成访问令牌失败');
    }
  }

  /**
   * 生成刷新令牌
   * @param {Object} user 用户信息
   * @returns {string} JWT刷新令牌
   */
  async generateRefreshToken(user) {
    try {
      logger.debug('开始生成刷新令牌，用户:', user.id);
      const payload = {
        userId: user.id, // 使用统一的userId属性
        type: 'refresh'
      };

      return jwt.sign(
        payload,
        this.config.refreshToken.secret,
        {
          expiresIn: this.config.refreshToken.expiresIn,
          algorithm: this.config.algorithm,
          issuer: this.config.issuer
        }
      );
    } catch (error) {
      logger.error('生成刷新令牌失败:', error);
      throw new TokenError('生成刷新令牌失败');
    }
  }

  /**
   * 生成令牌对
   * @param {Object} user 用户信息
   * @returns {Object} 包含访问令牌和刷新令牌的对象
   */
  async generateTokenPair(user) {
    logger.debug('开始生成令牌对，用户ID:', user.id);
    try {
      const [accessToken, refreshToken] = await Promise.all([
        this.generateAccessToken(user),
        this.generateRefreshToken(user)
      ]);

      logger.debug('令牌对生成成功');
      return { accessToken, refreshToken };
    } catch (error) {
      logger.error('生成令牌对失败:', error);
      throw new TokenError('生成令牌对失败: ' + error.message);
    }
  }

  /**
   * 验证访问令牌
   * @param {string} token JWT令牌
   * @returns {Object} 解码后的载荷
   */
  verifyAccessToken(token) {
    try {
      if (!token) {
        throw new TokenError('令牌未提供');
      }
      const decoded = jwt.verify(token, this.config.accessToken.secret, {
        algorithms: [this.config.algorithm],
        issuer: this.config.issuer
      });

      if (decoded.type !== 'access') {
        throw new TokenError('无效的令牌类型');
      }

      return decoded;
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new TokenExpiredError('访问令牌已过期');
      }
      logger.error('访问令牌验证失败:', error);
      throw new TokenError('无效的访问令牌');
    }
  }

  /**
   * 验证刷新令牌
   * @param {string} token JWT令牌
   * @returns {Object} 解码后的载荷
   */
  verifyRefreshToken(token) {
    try {
      if (!token) {
        throw new TokenError('刷新令牌未提供');
      }
      const decoded = jwt.verify(token, this.config.refreshToken.secret, {
        algorithms: [this.config.algorithm],
        issuer: this.config.issuer
      });

      if (decoded.type !== 'refresh') {
        throw new TokenError('无效的令牌类型');
      }

      return decoded;
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new TokenExpiredError('刷新令牌已过期，请重新登录');
      }
      logger.error('刷新令牌验证失败:', error);
      throw new TokenError('无效的刷新令牌');
    }
  }

  /**
   * 刷新访问令牌
   * @param {string} refreshToken 刷新令牌
   * @returns {Object} 新的访问令牌
   */
  async refreshAccessToken(refreshToken) {
    try {
      const decoded = this.verifyRefreshToken(refreshToken);
      const user = { id: decoded.userId }; // 使用统一的userId属性
      return await this.generateAccessToken(user);
    } catch (error) {
      logger.error('刷新访问令牌失败:', error);
      throw error;
    }
  }
  
  /**
   * 撤销令牌
   * @param {string} token 要撤销的令牌
   * @returns {boolean} 撤销是否成功
   */
  async revokeToken(token) {
    try {
      // 简单实现，实际应存入黑名单
      logger.info('令牌已被撤销');
      return true;
    } catch (error) {
      logger.error('撤销令牌失败:', error);
      throw new TokenError('撤销令牌失败');
    }
  }

  /**
   * 从请求头中提取令牌
   * @param {Object} req Express请求对象
   * @returns {string|null} 提取的令牌或null
   */
  extractTokenFromHeader(req) {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return null;
      }
      return authHeader.substring(7); // 移除 'Bearer ' 前缀
    } catch (error) {
      logger.error('从请求头提取令牌失败:', error);
      return null;
    }
  }
  
  /**
   * 将令牌加入黑名单
   * @param {string} token 要拉黑的令牌
   * @returns {Promise<boolean>} 操作是否成功
   */
  async blacklistToken(token) {
    // 简单实现，直接返回成功
    logger.info('令牌已加入黑名单');
    return true;
  }
}

// 创建实例并导出
const tokenService = new TokenService();
logger.info('TokenService实例已创建');
module.exports = tokenService; 