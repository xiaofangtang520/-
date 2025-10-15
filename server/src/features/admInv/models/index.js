/**
 * Admin-Invitations模块 - 模型索引文件
 * 导出所有Admin-Invitations功能需要的模型
 */

const db = require('../utils/admInvDb');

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
      const id = await db.insertAndGetId('user_invitation_codes', {
        ...data,
        created_at: new Date()
      });
      
      return { id, ...data };
    } catch (error) {
      console.error('创建邀请码失败:', error);
      throw error;
    }
  }
  
  /**
   * 获取邀请码列表
   * 
   * @param {Object} options - 查询选项
   * @param {number} options.page - 页码，从1开始
   * @param {number} options.pageSize - 每页记录数
   * @param {string} options.status - 状态筛选
   * @returns {Promise<Object>} 分页的邀请码列表
   */
  static async findAll(options = {}) {
    try {
      const page = options.page || 1;
      const pageSize = options.pageSize || 10;
      const offset = (page - 1) * pageSize;
      const status = options.status;
      
      // 构建WHERE子句
      let whereClause = '';
      const params = [];
      
      if (status) {
        whereClause = 'WHERE uic.status = ?';
        params.push(status);
      }
      
      // 查询邀请码列表
      const [codes] = await db.query(
        `SELECT uic.*, u.username as created_by_name, 
            IFNULL(COUNT(DISTINCT ir.user_id), 0) as used_count
         FROM user_invitation_codes uic
         LEFT JOIN users u ON uic.created_by = u.id
         LEFT JOIN invitation_records ir ON uic.code = ir.invitation_code AND ir.status = 'used'
         ${whereClause}
         GROUP BY uic.id
         ORDER BY uic.created_at DESC
         LIMIT ? OFFSET ?`,
        [...params, pageSize, offset]
      );
      
      // 查询总记录数
      const [totalRows] = await db.query(
        `SELECT COUNT(*) AS total
         FROM user_invitation_codes uic
         ${whereClause}`,
        params
      );
      
      return {
        codes,
        pagination: {
          total: totalRows[0].total,
          page,
          pageSize,
          totalPages: Math.ceil(totalRows[0].total / pageSize)
        }
      };
    } catch (error) {
      console.error('获取邀请码列表失败:', error);
      throw error;
    }
  }
  
  /**
   * 根据ID获取邀请码
   * 
   * @param {number} id - 邀请码ID
   * @returns {Promise<Object|null>} 邀请码对象或null
   */
  static async findById(id) {
    try {
      const [rows] = await db.query(
        `SELECT uic.*, u.username as created_by_name
         FROM user_invitation_codes uic
         LEFT JOIN users u ON uic.created_by = u.id
         WHERE uic.id = ?`,
        [id]
      );
      
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error('获取邀请码失败:', error);
      throw error;
    }
  }
  
  /**
   * 更新邀请码状态
   * 
   * @param {number} id - 邀请码ID
   * @param {string} status - 新状态
   * @returns {Promise<boolean>} 是否更新成功
   */
  static async updateStatus(id, status) {
    try {
      const [result] = await db.query(
        `UPDATE user_invitation_codes
         SET status = ?, updated_at = NOW()
         WHERE id = ?`,
        [status, id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('更新邀请码状态失败:', error);
      throw error;
    }
  }
  
  /**
   * 删除邀请码
   * 
   * @param {number} id - 邀请码ID
   * @returns {Promise<boolean>} 是否删除成功
   */
  static async delete(id) {
    try {
      const [result] = await db.query(
        'DELETE FROM user_invitation_codes WHERE id = ?',
        [id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('删除邀请码失败:', error);
      throw error;
    }
  }
}

/**
 * 邀请记录模型类
 */
class InvitationRecord {
  /**
   * 获取邀请记录列表
   * 
   * @param {Object} options - 查询选项
   * @param {number} options.page - 页码，从1开始
   * @param {number} options.pageSize - 每页记录数
   * @param {string} options.invitationCode - 邀请码筛选
   * @returns {Promise<Object>} 分页的邀请记录列表
   */
  static async findAll(options = {}) {
    try {
      const page = options.page || 1;
      const pageSize = options.pageSize || 10;
      const offset = (page - 1) * pageSize;
      const invitationCode = options.invitationCode;
      
      // 构建WHERE子句
      let whereClause = '';
      const params = [];
      
      if (invitationCode) {
        whereClause = 'WHERE ir.invitation_code = ?';
        params.push(invitationCode);
      }
      
      // 查询邀请记录列表
      const [records] = await db.query(
        `SELECT ir.*, u.username, u.email 
         FROM invitation_records ir
         LEFT JOIN users u ON ir.user_id = u.id
         ${whereClause}
         ORDER BY ir.created_at DESC
         LIMIT ? OFFSET ?`,
        [...params, pageSize, offset]
      );
      
      // 查询总记录数
      const [totalRows] = await db.query(
        `SELECT COUNT(*) AS total
         FROM invitation_records ir
         ${whereClause}`,
        params
      );
      
      return {
        records,
        pagination: {
          total: totalRows[0].total,
          page,
          pageSize,
          totalPages: Math.ceil(totalRows[0].total / pageSize)
        }
      };
    } catch (error) {
      console.error('获取邀请记录列表失败:', error);
      throw error;
    }
  }
}

// 导出所有模型
module.exports = {
  InvitationCode,
  InvitationRecord
}; 