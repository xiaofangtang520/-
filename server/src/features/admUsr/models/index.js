/**
 * Admin-Users模块 - 模型索引文件
 * 导出所有Admin-Users功能需要的模型
 */

const db = require('../utils/admUsrDb');

/**
 * 用户管理模型类
 */
class User {
  /**
   * 获取用户列表
   * 
   * @param {Object} options - 查询选项
   * @param {number} options.page - 页码，从1开始
   * @param {number} options.pageSize - 每页记录数
   * @param {string} options.status - 状态筛选
   * @param {string} options.searchTerm -
   * @returns {Promise<Object>} 分页的用户列表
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
        whereClause = 'WHERE u.status = ?';
        params.push(status);
      }
      
      if (searchTerm) {
        const searchPattern = `%${searchTerm}%`;
        if (whereClause) {
          whereClause += ' AND (u.username LIKE ? OR u.email LIKE ?)';
        } else {
          whereClause = 'WHERE (u.username LIKE ? OR u.email LIKE ?)';
        }
        params.push(searchPattern, searchPattern);
      }
      
      // 查询用户列表
      const [users] = await db.query(
        `SELECT u.*, up.display_name, up.avatar 
         FROM users u
         LEFT JOIN user_profiles up ON u.id = up.user_id
         ${whereClause}
         ORDER BY u.created_at DESC
         LIMIT ? OFFSET ?`,
        [...params, pageSize, offset]
      );
      
      // 查询总记录数
      const [totalRows] = await db.query(
        `SELECT COUNT(*) AS total
         FROM users u
         ${whereClause}`,
        params
      );
      
      return {
        users,
        pagination: {
          total: totalRows[0].total,
          page,
          pageSize,
          totalPages: Math.ceil(totalRows[0].total / pageSize)
        }
      };
    } catch (error) {
      console.error('获取用户列表失败:', error);
      throw error;
    }
  }
  
  /**
   * 根据ID获取用户详情
   * 
   * @param {number} id - 用户ID
   * @returns {Promise<Object|null>} 用户详情或null
   */
  static async findById(id) {
    try {
      const [rows] = await db.query(
        `SELECT u.*, up.* 
         FROM users u
         LEFT JOIN user_profiles up ON u.id = up.user_id
         WHERE u.id = ?`,
        [id]
      );
      
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error('获取用户详情失败:', error);
      throw error;
    }
  }
  
  /**
   * 更新用户状态
   * 
   * @param {number} id - 用户ID
   * @param {string} status - 新状态
   * @returns {Promise<boolean>} 是否更新成功
   */
  static async updateStatus(id, status) {
    try {
      const [result] = await db.query(
        `UPDATE users
         SET status = ?, updated_at = NOW()
         WHERE id = ?`,
        [status, id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('更新用户状态失败:', error);
      throw error;
    }
  }
  
  /**
   * 更新用户信息
   * 
   * @param {number} id - 用户ID
   * @param {Object} data - 更新数据
   * @returns {Promise<boolean>} 是否更新成功
   */
  static async update(id, data) {
    try {
      const userFields = {};
      const profileFields = {};
      
      // 分离用户表和用户资料表的字段
      for (const [key, value] of Object.entries(data)) {
        if (['username', 'email', 'status', 'role'].includes(key)) {
          userFields[key] = value;
        } else {
          profileFields[key] = value;
        }
      }
      
      let success = true;
      
      // 更新用户表
      if (Object.keys(userFields).length > 0) {
        const userEntries = Object.entries(userFields);
        const userSetClause = userEntries.map(([key]) => `${key} = ?`).join(', ');
        const userValues = userEntries.map(([, value]) => value);
        
        userValues.push(id);
        
        const [userResult] = await db.query(
          `UPDATE users SET ${userSetClause}, updated_at = NOW() WHERE id = ?`,
          userValues
        );
        
        success = userResult.affectedRows > 0;
      }
      
      // 更新用户资料表
      if (Object.keys(profileFields).length > 0) {
        const profileEntries = Object.entries(profileFields);
        const profileSetClause = profileEntries.map(([key]) => `${key} = ?`).join(', ');
        const profileValues = profileEntries.map(([, value]) => value);
        
        profileValues.push(id);
        
        // 先检查用户资料是否存在
        const [profileExists] = await db.query(
          'SELECT 1 FROM user_profiles WHERE user_id = ?',
          [id]
        );
        
        if (profileExists.length > 0) {
          // 更新现有记录
          const [profileResult] = await db.query(
            `UPDATE user_profiles SET ${profileSetClause}, updated_at = NOW() WHERE user_id = ?`,
            profileValues
          );
          
          success = success && profileResult.affectedRows > 0;
        } else {
          // 创建新记录
          profileFields.user_id = id;
          await db.insertAndGetId('user_profiles', profileFields);
        }
      }
      
      return success;
    } catch (error) {
      console.error('更新用户信息失败:', error);
      throw error;
    }
  }
  
  /**
   * 删除用户
   * 
   * @param {number} id - 用户ID
   * @returns {Promise<boolean>} 是否删除成功
   */
  static async delete(id) {
    try {
      await db.transaction(async (connection) => {
        // 删除用户资料
        await connection.query(
          'DELETE FROM user_profiles WHERE user_id = ?',
          [id]
        );
        
        // 删除用户
        await connection.query(
          'DELETE FROM users WHERE id = ?',
          [id]
        );
      });
      
      return true;
    } catch (error) {
      console.error('删除用户失败:', error);
      throw error;
    }
  }
}

// 导出所有模型
module.exports = {
  User
};