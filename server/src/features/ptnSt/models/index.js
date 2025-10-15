/**
 * 合作伙伴状态功能模块模型索引
 * 
 * 此文件集中导出合作伙伴状态功能相关的所有模型
 */

const db = require('../utils/ptnStDb');

/**
 * 合作伙伴状态模型类
 */
class PartnerStatus {
  /**
   * 获取合作伙伴状态
   * 
   * @param {number} userId - 用户ID
   * @returns {Promise<Object|null>} 状态对象或null
   */
  static async getStatus(userId) {
    try {
      // 获取最新的申请状态
      const [applications] = await db.query(
        `SELECT pa.*, pi.company_name, pi.contact_name 
         FROM partner_applications pa
         LEFT JOIN partner_info pi ON pa.partner_id = pi.partner_id
         WHERE pa.user_id = ?
         ORDER BY pa.created_at DESC
         LIMIT 1`,
        [userId]
      );
      
      if (applications.length === 0) {
        return null;
      }
      
      return applications[0];
    } catch (error) {
      console.error('获取合作伙伴状态失败:', error);
      throw error;
    }
  }
  
  /**
   * 获取合作伙伴详细信息
   * 
   * @param {number} userId - 用户ID
   * @returns {Promise<Object|null>} 合作伙伴详细信息或null
   */
  static async getPartnerDetails(userId) {
    try {
      const [rows] = await db.query(
        `SELECT pi.*, u.username, u.email, u.created_at as user_created_at
         FROM partner_info pi
         JOIN users u ON pi.user_id = u.id
         WHERE pi.user_id = ?`,
        [userId]
      );
      
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error('获取合作伙伴详细信息失败:', error);
      throw error;
    }
  }
  
  /**
   * 获取合作伙伴申请历史
   * 
   * @param {number} userId - 用户ID
   * @returns {Promise<Array>} 申请历史数组
   */
  static async getApplicationHistory(userId) {
    try {
      const [rows] = await db.query(
        `SELECT * FROM partner_applications
         WHERE user_id = ?
         ORDER BY created_at DESC`,
        [userId]
      );
      
      return rows;
    } catch (error) {
      console.error('获取申请历史失败:', error);
      throw error;
    }
  }
  
  /**
   * 检查用户是否是合作伙伴
   * 
   * @param {number} userId - 用户ID
   * @returns {Promise<boolean>} 是否是合作伙伴
   */
  static async isPartner(userId) {
    try {
      const [rows] = await db.query(
        `SELECT COUNT(*) as count FROM partner_info
         WHERE user_id = ? AND status = 'active'`,
        [userId]
      );
      
      return rows[0].count > 0;
    } catch (error) {
      console.error('检查合作伙伴状态失败:', error);
      throw error;
    }
  }
}

// 导出所有模型
module.exports = {
  PartnerStatus
}; 