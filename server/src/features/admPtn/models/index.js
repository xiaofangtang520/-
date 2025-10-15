/**
 * Admin-Partners模块 - 模型索引文件
 * 导出所有Admin-Partners功能需要的模型
 */

const db = require('../utils/admPtnDb');

/**
 * 合作伙伴管理模型类
 */
class Partner {
  /**
   * 获取合作伙伴列表
   * 
   * @param {Object} options - 查询选项
   * @param {number} options.page - 页码，从1开始
   * @param {number} options.pageSize - 每页记录数
   * @param {string} options.status - 状态筛选
   * @param {string} options.searchTerm - 搜索关键词
   * @returns {Promise<Object>} 分页的合作伙伴列表
   */
  static async findAll(options = {}) {
    try {
      const page = options.page || 1;
      const pageSize = options.pageSize || 10;
      const offset = (page - 1) * pageSize;
      const status = options.status;
      const searchTerm = options.searchTerm;
      
      // 构建WHERE子句
      let whereClause = '';
      const params = [];
      
      if (status) {
        whereClause = 'WHERE pi.status = ?';
        params.push(status);
      }
      
      if (searchTerm) {
        const searchPattern = `%${searchTerm}%`;
        if (whereClause) {
          whereClause += ' AND (pi.company_name LIKE ? OR pi.contact_name LIKE ? OR u.email LIKE ?)';
        } else {
          whereClause = 'WHERE (pi.company_name LIKE ? OR pi.contact_name LIKE ? OR u.email LIKE ?)';
        }
        params.push(searchPattern, searchPattern, searchPattern);
      }
      
      // 查询合作伙伴列表
      const [partners] = await db.query(
        `SELECT pi.*, u.username, u.email, u.status AS user_status
         FROM partner_info pi
         LEFT JOIN users u ON pi.user_id = u.id
         ${whereClause}
         ORDER BY pi.created_at DESC
         LIMIT ? OFFSET ?`,
        [...params, pageSize, offset]
      );
      
      // 查询总记录数
      const [totalRows] = await db.query(
        `SELECT COUNT(*) AS total
         FROM partner_info pi
         LEFT JOIN users u ON pi.user_id = u.id
         ${whereClause}`,
        params
      );
      
      return {
        partners,
        pagination: {
          total: totalRows[0].total,
          page,
          pageSize,
          totalPages: Math.ceil(totalRows[0].total / pageSize)
        }
      };
    } catch (error) {
      console.error('获取合作伙伴列表失败:', error);
      throw error;
    }
  }
  
  /**
   * 根据ID获取合作伙伴详情
   * 
   * @param {number} id - 合作伙伴ID
   * @returns {Promise<Object|null>} 合作伙伴详情或null
   */
  static async findById(id) {
    try {
      const [rows] = await db.query(
        `SELECT pi.*, u.username, u.email, u.status AS user_status
         FROM partner_info pi
         LEFT JOIN users u ON pi.user_id = u.id
         WHERE pi.id = ?`,
        [id]
      );
      
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error('获取合作伙伴详情失败:', error);
      throw error;
    }
  }
  
  /**
   * 更新合作伙伴状态
   * 
   * @param {number} id - 合作伙伴ID
   * @param {string} status - 新状态
   * @param {string} remarks - 备注
   * @returns {Promise<boolean>} 是否更新成功
   */
  static async updateStatus(id, status, remarks) {
    try {
      const [result] = await db.query(
        `UPDATE partner_info
         SET status = ?, remarks = ?, updated_at = NOW()
         WHERE id = ?`,
        [status, remarks || null, id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('更新合作伙伴状态失败:', error);
      throw error;
    }
  }
  
  /**
   * 删除合作伙伴
   * 
   * @param {number} id - 合作伙伴ID
   * @returns {Promise<boolean>} 是否删除成功
   */
  static async delete(id) {
    try {
      const [result] = await db.query(
        'DELETE FROM partner_info WHERE id = ?',
        [id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('删除合作伙伴失败:', error);
      throw error;
    }
  }
}

// 导出模型
module.exports = {
  Partner
}; 