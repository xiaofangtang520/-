/**
 * 管理员功能模块数据库工具
 * 
 * 提供管理员模块所需的数据库操作功能
 */

const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

// 加载环境变量
dotenv.config();

// 创建数据库连接池
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'denglu',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true // 将日期返回为字符串而非Date对象
});

/**
 * 执行SQL查询
 * 
 * @param {string} sql - SQL查询语句
 * @param {Array} params - 查询参数
 * @returns {Promise<Array>} - 查询结果
 */
const query = async (sql, params = []) => {
  try {
    return await pool.query(sql, params);
  } catch (error) {
    console.error('数据库查询错误:', error);
    throw error;
  }
};

/**
 * 执行事务
 * 
 * @param {Function} callback - 事务回调函数，接收connection作为参数
 * @returns {Promise<any>} - 事务执行结果
 */
const transaction = async (callback) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    console.error('事务执行错误:', error);
    throw error;
  } finally {
    connection.release();
  }
};

/**
 * 插入记录并返回ID
 * 
 * @param {string} table - 表名
 * @param {Object} data - 要插入的数据对象
 * @returns {Promise<number>} - 插入记录的ID
 */
const insertAndGetId = async (table, data) => {
  const columns = Object.keys(data);
  const values = Object.values(data);
  const placeholders = Array(columns.length).fill('?').join(', ');
  
  const sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})`;
  
  const [result] = await query(sql, values);
  return result.insertId;
};

/**
 * 执行批量插入
 * 
 * @param {string} table - 表名
 * @param {Array<string>} columns - 列名数组
 * @param {Array<Array>} values - 值数组的数组
 * @returns {Promise<Object>} - 插入结果
 */
const batchInsert = async (table, columns, values) => {
  if (!table || !columns.length || !values.length) {
    throw new Error('批量插入参数无效');
  }

  const placeholders = values.map(() => 
    `(${Array(columns.length).fill('?').join(', ')})`
  ).join(', ');
  
  const flatValues = values.flat();
  
  const sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES ${placeholders}`;
  
  return await query(sql, flatValues);
};

module.exports = {
  pool,
  query,
  transaction,
  insertAndGetId,
  batchInsert
}; 