/**
 * 密码重置功能模块模型索引
 * 
 * 此文件集中导出密码重置功能相关的所有模型
 */

const db = require('../utils/fgtPwdDb');

/**
 * 密码重置模型类
 */
class PasswordReset {
  /**
   * 创建密码重置记录
   * 
   * @param {Object} data - 密码重置数据
   * @param {number} data.user_id - 用户ID
   * @param {string} data.token - 重置令牌
   * @param {Date} data.expires_at - 过期时间
   * @returns {Promise<Object>} 创建的密码重置对象
   */
  static async create(data) {
    try {
      const id = await db.insertAndGetId('password_resets', {
        ...data,
        created_at: new Date()
      });
      
      return { id, ...data };
    } catch (error) {
      console.error('创建密码重置记录失败:', error);
      throw error;
    }
  }
  
  /**
   * 根据令牌查找密码重置记录
   * 
   * @param {string} token - 重置令牌
   * @returns {Promise<Object|null>} 密码重置对象或null
   */
  static async findByToken(token) {
    try {
      const [rows] = await db.query(
        'SELECT * FROM password_resets WHERE token = ? AND expires_at > NOW()',
        [token]
      );
      
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error('查询密码重置记录失败:', error);
      throw error;
    }
  }
  
  /**
   * 根据用户ID查找密码重置记录
   * 
   * @param {number} userId - 用户ID
   * @returns {Promise<Object|null>} 密码重置对象或null
   */
  static async findByUserId(userId) {
    try {
      const [rows] = await db.query(
        'SELECT * FROM password_resets WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
        [userId]
      );
      
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error('查询密码重置记录失败:', error);
      throw error;
    }
  }
  
  /**
   * 删除密码重置记录
   * 
   * @param {string} token - 重置令牌
   * @returns {Promise<boolean>} 是否成功删除
   */
  static async delete(token) {
    try {
      const [result] = await db.query(
        'DELETE FROM password_resets WHERE token = ?',
        [token]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('删除密码重置记录失败:', error);
      throw error;
    }
  }
  
  /**
   * 清理过期的密码重置记录
   * 
   * @returns {Promise<number>} 删除的记录数
   */
  static async cleanExpired() {
    try {
      const [result] = await db.query(
        'DELETE FROM password_resets WHERE expires_at <= NOW()'
      );
      
      return result.affectedRows;
    } catch (error) {
      console.error('清理过期密码重置记录失败:', error);
      throw error;
    }
  }
}

// 导出所有模型
module.exports = {
  PasswordReset
}; 