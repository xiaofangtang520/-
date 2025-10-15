/**
 * 合作伙伴申请功能模块模型索引
 * 
 * 此文件集中导出合作伙伴申请功能相关的所有模型
 */

const db = require('../utils/ptnAppDb');

/**
 * 合作伙伴申请模型类
 */
class PartnerApplication {
  /**
   * 创建合作伙伴申请
   * 
   * @param {Object} data - 申请数据
   * @returns {Promise<Object>} 创建的申请对象
   */
  static async create(data) {
    try {
      const id = await db.insertAndGetId('partner_applications', {
        ...data,
        created_at: new Date()
      });
      
      return { id, ...data };
    } catch (error) {
      console.error('创建合作伙伴申请失败:', error);
      throw error;
    }
  }
  
  /**
   * 根据ID查找申请
   * 
   * @param {number} id - 申请ID
   * @returns {Promise<Object|null>} 申请对象或null
   */
  static async findById(id) {
    try {
      const [rows] = await db.query(
        'SELECT * FROM partner_applications WHERE id = ?',
        [id]
      );
      
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error('查询合作伙伴申请失败:', error);
      throw error;
    }
  }
  
  /**
   * 根据用户ID查找申请
   * 
   * @param {number} userId - 用户ID
   * @returns {Promise<Array>} 申请数组
   */
  static async findByUserId(userId) {
    try {
      const [rows] = await db.query(
        'SELECT * FROM partner_applications WHERE user_id = ? ORDER BY created_at DESC',
        [userId]
      );
      
      return rows;
    } catch (error) {
      console.error('查询用户合作伙伴申请失败:', error);
      throw error;
    }
  }
  
  /**
   * 更新申请状态
   * 
   * @param {number} id - 申请ID
   * @param {string} status - 新状态
   * @param {string} [remarks] - 备注
   * @returns {Promise<boolean>} 是否成功
   */
  static async updateStatus(id, status, remarks) {
    try {
      const [result] = await db.query(
        'UPDATE partner_applications SET status = ?, remarks = ?, updated_at = NOW() WHERE id = ?',
        [status, remarks, id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('更新合作伙伴申请状态失败:', error);
      throw error;
    }
  }
}

/**
 * 合作伙伴信息模型类
 */
class PartnerInfo {
  /**
   * 创建合作伙伴信息
   * 
   * @param {Object} data - 合作伙伴信息
   * @returns {Promise<Object>} 创建的合作伙伴信息对象
   */
  static async create(data) {
    try {
      const id = await db.insertAndGetId('partner_info', {
        ...data,
        created_at: new Date()
      });
      
      return { id, ...data };
    } catch (error) {
      console.error('创建合作伙伴信息失败:', error);
      throw error;
    }
  }
  
  /**
   * 根据用户ID查找合作伙伴信息
   * 
   * @param {number} userId - 用户ID
   * @returns {Promise<Object|null>} 合作伙伴信息对象或null
   */
  static async findByUserId(userId) {
    try {
      const [rows] = await db.query(
        'SELECT * FROM partner_info WHERE user_id = ?',
        [userId]
      );
      
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error('查询合作伙伴信息失败:', error);
      throw error;
    }
  }
  
  /**
   * 更新合作伙伴信息
   * 
   * @param {number} userId - 用户ID
   * @param {Object} data - 更新数据
   * @returns {Promise<boolean>} 是否成功
   */
  static async update(userId, data) {
    try {
      const entries = Object.entries(data);
      if (entries.length === 0) return true;
      
      const setClause = entries.map(([key]) => `${key} = ?`).join(', ');
      const values = entries.map(([, value]) => value);
      
      values.push(userId);
      
      const [result] = await db.query(
        `UPDATE partner_info SET ${setClause}, updated_at = NOW() WHERE user_id = ?`,
        values
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('更新合作伙伴信息失败:', error);
      throw error;
    }
  }
}

// 导出所有模型
module.exports = {
  PartnerApplication,
  PartnerInfo
}; 