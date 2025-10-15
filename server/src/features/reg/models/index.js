/**
 * 注册功能模块模型索引
 * 
 * 此文件集中导出注册功能相关的所有模型
 */

const db = require('../utils/regDb');

/**
 * 注册功能模型类
 */
class Registration {
  /**
   * 检查邮箱是否已注册
   * 
   * @param {string} email - 邮箱地址
   * @returns {Promise<boolean>} 邮箱是否已存在
   */
  static async isEmailTaken(email) {
    try {
      const query = 'SELECT COUNT(*) as count FROM users WHERE email = ?';
      const [rows] = await db.query(query, [email]);
      return rows[0].count > 0;
    } catch (error) {
      console.error('检查邮箱是否存在失败:', error);
      throw error;
    }
  }

  /**
   * 检查用户名是否已被使用
   * 
   * @param {string} username - 用户名
   * @returns {Promise<boolean>} 用户名是否已存在
   */
  static async isUsernameTaken(username) {
    try {
      const query = 'SELECT COUNT(*) as count FROM users WHERE username = ?';
      const [rows] = await db.query(query, [username]);
      return rows[0].count > 0;
    } catch (error) {
      console.error('检查用户名是否存在失败:', error);
      throw error;
    }
  }
}

// 导出所有模型
module.exports = {
  Registration
}; 