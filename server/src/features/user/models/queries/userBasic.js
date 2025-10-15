/**
 * 用户基本信息查询模块
 * 处理基础用户查询和更新操作
 */
const { User } = require('../../models/index');

/**
 * 用户基本信息查询功能
 */
const userBase = {
  /**
   * 根据ID查找用户
   * @param {number} id - 用户ID
   * @returns {Promise<Object|null>} 用户对象或null
   */
  async findById(id) {
    try {
      return await User.findByPk(id);
    } catch (error) {
      console.error('查询用户失败:', error);
      throw error;
    }
  },

  /**
   * 根据用户名查找用户
   * @param {string} username - 用户名
   * @returns {Promise<Object|null>} 用户对象或null
   */
  async findByUsername(username) {
    try {
      console.log('[userBasic] findByUsername 入参:', username, '类型:', typeof username);
      const user = await User.findOne({
        where: { username }
      });
      console.log('[userBasic] findByUsername 查询结果:', user);
      return user;
    } catch (error) {
      console.error('[userBasic] 查询用户失败:', error);
      throw error;
    }
  },

  /**
   * 根据邮箱查找用户
   * @param {string} email - 邮箱
   * @returns {Promise<Object|null>} 用户对象或null
   */
  async findByEmail(email) {
    try {
      console.log('[userBasic] findByEmail 入参:', email, '类型:', typeof email);
      const user = await User.findOne({
        where: { email }
      });
      console.log('[userBasic] findByEmail 查询结果:', user);
      return user;
    } catch (error) {
      console.error('[userBasic] 按邮箱查询用户失败:', error);
      throw error;
    }
  },

  /**
   * 更新用户最后登录时间
   * @param {number} id - 用户ID
   * @returns {Promise<boolean>} 是否更新成功
   */
  async updateLastLogin(id) {
    try {
      console.log('[userBasic] updateLastLogin 入参:', id, '类型:', typeof id);
      const [updatedRows] = await User.update(
        { lastLogin: new Date() },
        { where: { id } }
      );
      console.log('[userBasic] updateLastLogin 更新行数:', updatedRows);
      return updatedRows > 0;
    } catch (error) {
      console.error('[userBasic] 更新用户最后登录时间失败:', error);
      throw error;
    }
  },

  /**
   * 更新用户状态
   * @param {number} id - 用户ID
   * @param {string} status - 用户状态
   * @returns {Promise<boolean>} 是否更新成功
   */
  async updateStatus(id, status) {
    try {
      const [updatedRows] = await User.update(
        { status },
        { where: { id } }
      );
      return updatedRows > 0;
    } catch (error) {
      console.error('更新用户状态失败:', error);
      throw error;
    }
  },

  /**
   * 更新用户MFA密钥
   * @param {number} id - 用户ID
   * @param {string} secret - MFA密钥
   * @param {boolean} enabled - 是否启用MFA
   * @returns {Promise<boolean>} 是否更新成功
   */
  async updateMfaSecret(id, secret, enabled = false) {
    try {
      const [updatedRows] = await User.update(
        { 
          mfaSecret: secret,
          mfaEnabled: enabled
        },
        { where: { id } }
      );
      return updatedRows > 0;
    } catch (error) {
      console.error('更新用户MFA密钥失败:', error);
      throw error;
    }
  },

  /**
   * 更新用户MFA状态
   * @param {number} id - 用户ID
   * @param {boolean} enabled - 是否启用MFA
   * @returns {Promise<boolean>} 是否更新成功
   */
  async updateMfaStatus(id, enabled) {
    try {
      const [updatedRows] = await User.update(
        { mfaEnabled: enabled },
        { where: { id } }
      );
      return updatedRows > 0;
    } catch (error) {
      console.error('更新用户MFA状态失败:', error);
      throw error;
    }
  },

  /**
   * 清除用户MFA设置
   * @param {number} id - 用户ID
   * @returns {Promise<boolean>} 是否更新成功
   */
  async clearMfa(id) {
    try {
      const [updatedRows] = await User.update(
        { 
          mfaEnabled: false,
          mfaSecret: null
        },
        { where: { id } }
      );
      return updatedRows > 0;
    } catch (error) {
      console.error('清除用户MFA设置失败:', error);
      throw error;
    }
  }
};

// 导出模块
module.exports = userBase; 