/**
 * 登录模块数据库服务
 */

const { Sequelize } = require('sequelize');
const config = require('../config');
const logger = require('../utils/loginLogger').forModule('SERVICE_DATABASE');

class DatabaseService {
  constructor() {
    this.sequelize = null;
    this.retryCount = 0;
    this.maxRetries = 3;
    this.retryDelay = 5000; // 5秒
  }

  async connect() {
    try {
      if (this.sequelize) {
        return this.sequelize;
      }

      this.sequelize = new Sequelize(
        config.database.database,
        config.database.username,
        config.database.password,
        {
          host: config.database.host,
          port: config.database.port,
          dialect: config.database.dialect,
          pool: config.database.pool,
          logging: config.database.logging
        }
      );

      // 测试连接
      await this.sequelize.authenticate();
      logger.info('数据库连接成功');
      
      // 重置重试计数
      this.retryCount = 0;
      
      return this.sequelize;
    } catch (error) {
      logger.error('数据库连接失败:', error);

      // 重试逻辑
      if (this.retryCount < this.maxRetries) {
        this.retryCount++;
        logger.info(`尝试第 ${this.retryCount} 次重新连接...`);
        
        await new Promise(resolve => setTimeout(resolve, this.retryDelay));
        return this.connect();
      }

      throw new Error(`数据库连接失败，已重试 ${this.maxRetries} 次: ${error.message}`);
    }
  }

  async disconnect() {
    if (this.sequelize) {
      try {
        await this.sequelize.close();
        this.sequelize = null;
        logger.info('数据库连接已关闭');
      } catch (error) {
        logger.error('关闭数据库连接时发生错误:', error);
        throw error;
      }
    }
  }

  getSequelize() {
    if (!this.sequelize) {
      throw new Error('数据库尚未连接，请先调用 connect() 方法');
    }
    return this.sequelize;
  }

  // 检查连接状态
  async checkConnection() {
    try {
      if (!this.sequelize) {
        return false;
      }
      await this.sequelize.authenticate();
      return true;
    } catch (error) {
      return false;
    }
  }

  // 重置连接
  async resetConnection() {
    await this.disconnect();
    return this.connect();
  }
  
  // 执行SQL查询
  async query(sql, params = []) {
    try {
      if (!this.sequelize) {
        await this.connect();
      }
      
      logger.info(`执行SQL查询: ${sql}`);
      if (params && params.length > 0) {
        logger.info(`查询参数: ${JSON.stringify(params)}`);
      }
      
      // 根据SQL类型决定查询方法
      if (sql.trim().toLowerCase().startsWith('select')) {
        // 查询操作返回结果集
        const results = await this.sequelize.query(sql, {
          replacements: params,
          type: Sequelize.QueryTypes.SELECT
        });
        return results;
      } else if (sql.trim().toLowerCase().startsWith('insert')) {
        // 插入操作返回插入ID
        const [result] = await this.sequelize.query(sql, {
          replacements: params,
          type: Sequelize.QueryTypes.INSERT
        });
        return { insertId: result };
      } else {
        // 更新或删除操作返回影响行数
        const [affectedRows] = await this.sequelize.query(sql, {
          replacements: params,
          type: Sequelize.QueryTypes.UPDATE
        });
        return { affectedRows };
      }
    } catch (error) {
      logger.error(`SQL查询失败: ${sql}`, error);
      throw error;
    }
  }
}

// 导出单例实例
module.exports = new DatabaseService(); 