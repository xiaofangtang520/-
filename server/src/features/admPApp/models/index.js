/**
 * Admin-Partner-Applications模块 - 模型索引文件
 * 导出所有Admin-Partner-Applications功能需要的模型
 */

const db = require('../utils/admPAppDb');

/**
 * 合作伙伴申请管理模型类
 */
class PartnerApplication {
  /**
   * 获取合作伙伴申请列表
   * 
   * @param {Object} options - 查询选项
   * @param {number} options.page - 页码，从1开始
   * @param {number} options.pageSize - 每页记录数
   * @param {string} options.status - 状态筛选
   * @param {string} options.searchTerm - 搜索关键词
   * @returns {Promise<Object>} 分页的合作伙伴申请列表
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
        whereClause = 'WHERE pa.status = ?';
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
      
      // 查询合作伙伴申请列表
      const [applications] = await db.query(
        `SELECT pa.*, pi.company_name, pi.contact_name, u.username, u.email
         FROM partner_applications pa
         LEFT JOIN partner_info pi ON pa.partner_id = pi.id
         LEFT JOIN users u ON pa.user_id = u.id
         ${whereClause}
         ORDER BY pa.created_at DESC
         LIMIT ? OFFSET ?`,
        [...params, pageSize, offset]
      );
      
      // 查询总记录数
      const [totalRows] = await db.query(
        `SELECT COUNT(*) AS total
         FROM partner_applications pa
         LEFT JOIN partner_info pi ON pa.partner_id = pi.id
         LEFT JOIN users u ON pa.user_id = u.id
         ${whereClause}`,
        params
      );
      
      return {
        applications,
        pagination: {
          total: totalRows[0].total,
          page,
          pageSize,
          totalPages: Math.ceil(totalRows[0].total / pageSize)
        }
      };
    } catch (error) {
      console.error('获取合作伙伴申请列表失败:', error);
      throw error;
    }
  }
  
  /**
   * 根据ID获取合作伙伴申请详情
   * 
   * @param {number} id - 申请ID
   * @returns {Promise<Object|null>} 申请详情或null
   */
  static async findById(id) {
    try {
      const [rows] = await db.query(
        `SELECT pa.*, pi.*, u.username, u.email, u.status AS user_status
         FROM partner_applications pa
         LEFT JOIN partner_info pi ON pa.partner_id = pi.id
         LEFT JOIN users u ON pa.user_id = u.id
         WHERE pa.id = ?`,
        [id]
      );
      
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error('获取合作伙伴申请详情失败:', error);
      throw error;
    }
  }
  
  /**
   * 更新合作伙伴申请状态
   * 
   * @param {number} id - 申请ID
   * @param {string} status - 新状态
   * @param {string} remarks - 备注
   * @returns {Promise<boolean>} 是否更新成功
   */
  static async updateStatus(id, status, remarks) {
    try {
      const [result] = await db.query(
        `UPDATE partner_applications
         SET status = ?, remarks = ?, updated_at = NOW()
         WHERE id = ?`,
        [status, remarks, id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('更新合作伙伴申请状态失败:', error);
      throw error;
    }
  }
  
  /**
   * 删除合作伙伴申请
   * 
   * @param {number} id - 申请ID
   * @returns {Promise<boolean>} 是否删除成功
   */
  static async delete(id) {
    try {
      const [result] = await db.query(
        'DELETE FROM partner_applications WHERE id = ?',
        [id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('删除合作伙伴申请失败:', error);
      throw error;
    }
  }
}

// 导出所有模型
module.exports = {
  PartnerApplication
}; 