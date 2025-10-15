/**
 * Admin模块 - 模型索引文件
 * 导出所有Admin功能需要的模型
 */

const db = require('../utils/admDb');

/**
 * 系统通知模型类
 */
class SystemNotice {
  /**
   * 创建系统通知
   * 
   * @param {Object} data - 通知数据
   * @returns {Promise<Object>} 创建的通知对象
   */
  static async create(data) {
    try {
      const id = await db.insertAndGetId('system_notices', {
        ...data,
        created_at: new Date()
      });
      
      return { id, ...data };
    } catch (error) {
      console.error('创建系统通知失败:', error);
      throw error;
    }
  }
  
  /**
   * 获取系统通知列表
   * 
   * @param {Object} options - 查询选项
   * @param {number} options.page - 页码，从1开始
   * @param {number} options.pageSize - 每页记录数
   * @param {string} options.status - 状态筛选
   * @returns {Promise<Object>} 分页的系统通知列表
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
        whereClause = 'WHERE status = ?';
        params.push(status);
      }
      
      // 查询系统通知列表
      const [notices] = await db.query(
        `SELECT * FROM system_notices
         ${whereClause}
         ORDER BY created_at DESC
         LIMIT ? OFFSET ?`,
        [...params, pageSize, offset]
      );
      
      // 查询总记录数
      const [totalRows] = await db.query(
        `SELECT COUNT(*) AS total
         FROM system_notices
         ${whereClause}`,
        params
      );
      
      return {
        notices,
        pagination: {
          total: totalRows[0].total,
          page,
          pageSize,
          totalPages: Math.ceil(totalRows[0].total / pageSize)
        }
      };
    } catch (error) {
      console.error('获取系统通知列表失败:', error);
      throw error;
    }
  }
  
  /**
   * 根据ID获取系统通知
   * 
   * @param {number} id - 通知ID
   * @returns {Promise<Object|null>} 通知对象或null
   */
  static async findById(id) {
    try {
      const [rows] = await db.query(
        'SELECT * FROM system_notices WHERE id = ?',
        [id]
      );
      
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error('获取系统通知失败:', error);
      throw error;
    }
  }
  
  /**
   * 更新系统通知
   * 
   * @param {number} id - 通知ID
   * @param {Object} data - 更新数据
   * @returns {Promise<boolean>} 是否更新成功
   */
  static async update(id, data) {
    try {
      const entries = Object.entries(data);
      if (entries.length === 0) return true;
      
      const setClause = entries.map(([key]) => `${key} = ?`).join(', ');
      const values = entries.map(([, value]) => value);
      
      values.push(id);
      
      const [result] = await db.query(
        `UPDATE system_notices SET ${setClause}, updated_at = NOW() WHERE id = ?`,
        values
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('更新系统通知失败:', error);
      throw error;
    }
  }
  
  /**
   * 删除系统通知
   * 
   * @param {number} id - 通知ID
   * @returns {Promise<boolean>} 是否删除成功
   */
  static async delete(id) {
    try {
      const [result] = await db.query(
        'DELETE FROM system_notices WHERE id = ?',
        [id]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      console.error('删除系统通知失败:', error);
      throw error;
    }
  }
}

/**
 * 操作日志模型类
 */
class OperationLog {
  /**
   * 创建操作日志
   * 
   * @param {Object} data - 日志数据
   * @returns {Promise<Object>} 创建的日志对象
   */
  static async create(data) {
    try {
      const id = await db.insertAndGetId('operation_logs', {
        ...data,
        created_at: new Date()
      });
      
      return { id, ...data };
    } catch (error) {
      console.error('创建操作日志失败:', error);
      throw error;
    }
  }
  
  /**
   * 获取操作日志列表
   * 
   * @param {Object} options - 查询选项
   * @param {number} options.page - 页码，从1开始
   * @param {number} options.pageSize - 每页记录数
   * @param {number} options.userId - 用户ID筛选
   * @returns {Promise<Object>} 分页的操作日志列表
   */
  static async findAll(options = {}) {
    try {
      const page = options.page || 1;
      const pageSize = options.pageSize || 10;
      const offset = (page - 1) * pageSize;
      const userId = options.userId;
      
      // 构建WHERE子句
      let whereClause = '';
      const params = [];
      
      if (userId) {
        whereClause = 'WHERE user_id = ?';
        params.push(userId);
      }
      
      // 查询操作日志列表
      const [logs] = await db.query(
        `SELECT ol.*, u.username 
         FROM operation_logs ol
         LEFT JOIN users u ON ol.user_id = u.id
         ${whereClause}
         ORDER BY ol.created_at DESC
         LIMIT ? OFFSET ?`,
        [...params, pageSize, offset]
      );
      
      // 查询总记录数
      const [totalRows] = await db.query(
        `SELECT COUNT(*) AS total
         FROM operation_logs
         ${whereClause}`,
        params
      );
      
      return {
        logs,
        pagination: {
          total: totalRows[0].total,
          page,
          pageSize,
          totalPages: Math.ceil(totalRows[0].total / pageSize)
        }
      };
    } catch (error) {
      console.error('获取操作日志列表失败:', error);
      throw error;
    }
  }
}

/**
 * 登录记录模型类
 */
class LoginRecord {
  /**
   * 创建登录记录
   * 
   * @param {Object} data - 记录数据
   * @returns {Promise<Object>} 创建的记录对象
   */
  static async create(data) {
    try {
      const id = await db.insertAndGetId('login_records', {
        ...data,
        created_at: new Date()
      });
      
      return { id, ...data };
    } catch (error) {
      console.error('创建登录记录失败:', error);
      throw error;
    }
  }
  
  /**
   * 获取登录记录列表
   * 
   * @param {Object} options - 查询选项
   * @param {number} options.page - 页码，从1开始
   * @param {number} options.pageSize - 每页记录数
   * @param {number} options.userId - 用户ID筛选
   * @returns {Promise<Object>} 分页的登录记录列表
   */
  static async findAll(options = {}) {
    try {
      const page = options.page || 1;
      const pageSize = options.pageSize || 10;
      const offset = (page - 1) * pageSize;
      const userId = options.userId;
      
      // 构建WHERE子句
      let whereClause = '';
      const params = [];
      
      if (userId) {
        whereClause = 'WHERE user_id = ?';
        params.push(userId);
      }
      
      // 查询登录记录列表
      const [records] = await db.query(
        `SELECT lr.*, u.username 
         FROM login_records lr
         LEFT JOIN users u ON lr.user_id = u.id
         ${whereClause}
         ORDER BY lr.created_at DESC
         LIMIT ? OFFSET ?`,
        [...params, pageSize, offset]
      );
      
      // 查询总记录数
      const [totalRows] = await db.query(
        `SELECT COUNT(*) AS total
         FROM login_records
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
      console.error('获取登录记录列表失败:', error);
      throw error;
    }
  }
}

// 导出所有模型
module.exports = {
  SystemNotice,
  OperationLog,
  LoginRecord
}; 