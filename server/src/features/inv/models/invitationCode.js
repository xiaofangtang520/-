/**
 * 邀请码模型
 */

const db = require('../utils/invCoreDb');

/**
 * 邀请码模型类
 */
class InvitationCode {
  /**
   * 创建邀请码
   * 
   * @param {Object} data - 邀请码数据
   * @returns {Promise<Object>} 创建的邀请码对象
   */
  static async create(data) {
    try {
      const id = await db.insertAndGetId('invitation_codes', data);
      return { id, ...data };
    } catch (error) {
      console.error('创建邀请码失败:', error);
      throw error;
    }
  }
  
  /**
   * 查找邀请码
   * 
   * @param {string} code - 邀请码
   * @returns {Promise<Object|null>} 邀请码对象或null
   */
  static async findByCode(code) {
    try {
      const [rows] = await db.query(
        'SELECT * FROM invitation_codes WHERE code = ?',
        [code]
      );
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error('查询邀请码失败:', error);
      throw error;
    }
  }
}

module.exports = InvitationCode; 