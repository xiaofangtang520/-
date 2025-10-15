/**
 * 用户功能模块数据库工具
 * 
 * 提供用户模块所需的数据库操作功能
 */

'use strict';

const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');
const dotenv = require('dotenv');

// 加载环境变量，优先加载项目根目录下的.env
const envPath = path.resolve(__dirname, '../../../../.env');
dotenv.config({ path: envPath });

// 读取数据库连接参数（支持独立功能模块配置）
const DB_HOST = process.env.USER_DB_HOST || process.env.DB_HOST || 'localhost';
const DB_PORT = process.env.USER_DB_PORT || process.env.DB_PORT || 3308;
const DB_NAME = process.env.USER_DB_NAME || process.env.DB_NAME || 'user_db';
const DB_USER = process.env.USER_DB_USER || process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.USER_DB_PASSWORD || process.env.DB_PASSWORD || '';

// 创建Sequelize实例（MySQL）
const sequelize = new Sequelize(DB_NAME, DB_USER, DB_PASSWORD, {
  host: DB_HOST,
  port: DB_PORT,
  dialect: 'mysql',
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  logging: false
});

// 模拟数据库查询
const query = async (sql, params = []) => {
  try {
    console.log('执行模拟SQL查询:', sql);
    return [[], {}];
  } catch (error) {
    console.error('SQL查询失败:', error);
    return [[], {}];
  }
};

// 模拟事务
const transaction = async (callback) => {
  const mockTransaction = {
    commit: () => Promise.resolve(),
    rollback: () => Promise.resolve()
  };
  
  try {
    const result = await callback(mockTransaction);
    await mockTransaction.commit();
    return result;
  } catch (error) {
    await mockTransaction.rollback();
    throw error;
  }
};

// 添加查询类型
Sequelize.QueryTypes = {
  SELECT: 'SELECT',
  INSERT: 'INSERT',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE'
};

// 导出
module.exports = {
  sequelize,
  Sequelize,
  DataTypes,
  query,
  transaction,
  QueryTypes: Sequelize.QueryTypes
}; 