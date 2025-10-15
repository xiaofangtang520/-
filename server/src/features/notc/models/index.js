/**
 * 通知功能模块模型索引
 * 
 * 此文件集中导出通知功能相关的所有模型
 */

const db = require('../utils/notcDb');

/**
 * 用户通知模型类
 */
class UserNotice {
  /**
   * 创建用户通知
   * 
   * @param {Object} data - 用户通知数据
   * @returns {Promise<Object>} 创建的用户通知对象
   */
  static async create(data) {
    try {
      const id = await db.insertAndGetId('user_notices', data);
      return { id, ...data };
    } catch (error) {
      console.error('创建用户通知失败:', error);
      throw error;
    }
  }
  
  /**
   * 获取用户的通知列表
   * 
   * @param {number} userId - 用户ID
   * @param {Object} options - 查询选项
   * @param {number} options.page - 页码
   * @param {number} options.pageSize - 每页数量
   * @returns {Promise<Array>} 用户通知数组
   */
  static async findByUserId(userId, options = {}) {
    try {
      const page = options.page || 1;
      const pageSize = options.pageSize || 20;
      const offset = (page - 1) * pageSize;
      
      const [rows] = await db.query(
        `SELECT * FROM user_notices 
         WHERE user_id = ? 
         ORDER BY created_at DESC 
         LIMIT ? OFFSET ?`,
        [userId, pageSize, offset]
      );
      
      return rows;
    } catch (error) {
      console.error('查询用户通知失败:', error);
      throw error;
    }
  }
  
  /**
   * 标记通知为已读
   * 
   * @param {number} id - 通知ID
   * @returns {Promise<boolean>} 是否成功
   */
  static async markAsRead(id) {
    try {
      const [result] = await db.query(
        'UPDATE user_notices SET read_at = NOW() WHERE id = ?',
        [id]
      );
      return result.affectedRows > 0;
    } catch (error) {
      console.error('标记通知已读失败:', error);
      throw error;
    }
  }
}

/**
 * 通知模板模型类
 */
class NoticeTemplate {
  /**
   * 获取模板
   * 
   * @param {string} code - 模板代码
   * @returns {Promise<Object|null>} 模板对象或null
   */
  static async findByCode(code) {
    try {
      const [rows] = await db.query(
        'SELECT * FROM notice_templates WHERE code = ?',
        [code]
      );
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error('查询通知模板失败:', error);
      throw error;
    }
  }
}

/**
 * 系统通知模型类
 */
class SystemNotice {
  /**
   * 创建系统通知
   * 
   * @param {Object} data - 系统通知数据
   * @returns {Promise<Object>} 创建的系统通知对象
   */
  static async create(data) {
    try {
      const id = await db.insertAndGetId('system_notices', data);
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
   * @param {number} options.page - 页码
   * @param {number} options.pageSize - 每页数量
   * @returns {Promise<Array>} 系统通知数组
   */
  static async findAll(options = {}) {
    try {
      const page = options.page || 1;
      const pageSize = options.pageSize || 20;
      const offset = (page - 1) * pageSize;
      
      const [rows] = await db.query(
        `SELECT * FROM system_notices 
         ORDER BY created_at DESC 
         LIMIT ? OFFSET ?`,
        [pageSize, offset]
      );
      
      return rows;
    } catch (error) {
      console.error('查询系统通知失败:', error);
      throw error;
    }
  }
}

// 导出所有模型
module.exports = {
  UserNotice,
  NoticeTemplate,
  SystemNotice
}; 