/**
 * 登录用户模型
 */

const db = require('../utils/loginDatabase');
const logger = require('../utils/loginLogger').forModule('USER_MODEL');
const { verifyPassword } = require('../utils/loginPassword');
const fs = require('fs');
const path = require('path');

// 添加日志记录函数
const logToFile = (message, level = 'info') => {
  try {
    // 使用loginLogger记录日志
    switch(level.toLowerCase()) {
      case 'debug':
        logger.debug(message);
        break;
      case 'error':
        logger.error(message);
        break;
      case 'warn':
        logger.warn(message);
        break;
      default:
        logger.info(message);
    }
    return true;
  } catch (error) {
    console.error('写入日志失败:', error);
    return false;
  }
};

class LoginUserModel {
  constructor() {
    this.tableName = 'users';
  }

  // 根据用户名查找用户
  async findByUsername(username) {
    try {
      const sql = `SELECT * FROM ${this.tableName} WHERE username = ?`;
      const result = await db.query(sql, [username]);
      return result[0];
    } catch (error) {
      logger.error('查询用户失败:', error);
      throw error;
    }
  }

  // 根据邮箱查找用户
  async findByEmail(email) {
    try {
      const sql = `SELECT * FROM ${this.tableName} WHERE email = ?`;
      const result = await db.query(sql, [email]);
      return result[0];
    } catch (error) {
      logger.error('根据邮箱查询用户失败:', error);
      throw error;
    }
  }

  // 通用查询方法，支持控制器中的findOne调用
  async findOne(options) {
    try {
      if (!options || !options.where) {
        throw new Error('查询条件不能为空');
      }

      const where = options.where;
      
      if (where.username) {
        return this.findByUsername(where.username);
      } else if (where.email) {
        return this.findByEmail(where.email);
      } else if (where.id) {
        return this.findById(where.id);
      } else {
        throw new Error('未提供有效的查询条件');
      }
    } catch (error) {
      logger.error('查询用户失败:', error);
      throw error;
    }
  }

  // 根据ID查找用户
  async findById(id) {
    try {
      if (!id) return null;
      
      const sql = `SELECT * FROM ${this.tableName} WHERE id = ?`;
      const results = await db.query(sql, [id]);
      
      // 确保结果处理一致，如果没有找到结果返回null
      return results && results.length > 0 ? results[0] : null;
    } catch (error) {
      logger.error('查询用户失败:', error);
      throw error;
    }
  }

  // 创建用户
  async create(userData) {
    try {
      const sql = `INSERT INTO ${this.tableName} SET ?`;
      const result = await db.query(sql, [userData]);
      return result.insertId;
    } catch (error) {
      logger.error('创建用户失败:', error);
      throw error;
    }
  }

  // 更新用户
  async update(id, userData) {
    try {
      const sql = `UPDATE ${this.tableName} SET ? WHERE id = ?`;
      await db.query(sql, [userData, id]);
      return true;
    } catch (error) {
      logger.error('更新用户失败:', error);
      throw error;
    }
  }

  // 删除用户
  async delete(id) {
    try {
      const sql = `DELETE FROM ${this.tableName} WHERE id = ?`;
      await db.query(sql, [id]);
      return true;
    } catch (error) {
      logger.error('删除用户失败:', error);
      throw error;
    }
  }

  // 验证用户密码
  async validatePassword(username, password) {
    try {
      const user = await this.findByUsername(username);
      if (!user) return null;

      // 使用密码验证工具进行验证
      const isValid = await verifyPassword(password, user.password);
      return isValid ? user : null;
    } catch (error) {
      logger.error('验证密码失败:', error);
      throw error;
    }
  }
}

module.exports = new LoginUserModel();
module.exports.logToFile = logToFile; 