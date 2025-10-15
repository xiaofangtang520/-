/**
 * 应用管理模块数据库配置文件
 */

const { Sequelize } = require('sequelize');
const path = require('path');
const config = require('./admAppConfig');

// 获取数据库配置
const dbConfig = config.database;

// 创建Sequelize实例
const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    pool: dbConfig.pool,
    logging: dbConfig.logging
  }
);

// 测试数据库连接
async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('数据库连接成功。');
    return true;
  } catch (error) {
    console.error('无法连接到数据库:', error);
    return false;
  }
}

// 导出实例
module.exports = sequelize; 