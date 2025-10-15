/**
 * 数据库结构检查工具
 * 查询数据库中所有表的结构信息
 */

const mysql = require('mysql2/promise');
const { DB_CONFIG } = require('./db-config');

async function checkDatabaseStructure() {
  console.log('=== 开始检查数据库结构 ===');
  
  // 创建数据库连接池
  const pool = mysql.createPool(DB_CONFIG);
  let connection;
  
  try {
    // 获取连接
    connection = await pool.getConnection();
    
    // 查询所有表
    const [tables] = await connection.query('SHOW TABLES');
    console.log(`\n发现 ${tables.length} 个数据库表:`);
    
    // 表名数组
    const tableNames = tables.map(table => Object.values(table)[0]);
    console.log(tableNames.join(', '));
    
    // 遍历所有表获取结构
    for (const tableName of tableNames) {
      console.log(`\n===== 表: ${tableName} =====`);
      
      // 获取表结构
      const [columns] = await connection.query(`DESCRIBE ${tableName}`);
      console.log('字段结构:');
      columns.forEach(column => {
        console.log(`- ${column.Field}: ${column.Type} ${column.Null === 'YES' ? '可为空' : '不可为空'} ${column.Key === 'PRI' ? '(主键)' : column.Key === 'UNI' ? '(唯一)' : column.Key === 'MUL' ? '(索引)' : ''}`);
      });
      
      // 获取索引信息
      const [indexes] = await connection.query(`SHOW INDEX FROM ${tableName}`);
      const uniqueIndexes = new Set();
      indexes.forEach(index => uniqueIndexes.add(index.Key_name));
      
      console.log('索引:');
      for (const indexName of uniqueIndexes) {
        const indexColumns = indexes
          .filter(index => index.Key_name === indexName)
          .map(index => index.Column_name);
        console.log(`- ${indexName}: ${indexColumns.join(', ')}`);
      }
      
      // 获取创建表的SQL语句
      const [createTable] = await connection.query(`SHOW CREATE TABLE ${tableName}`);
      console.log('\n创建表SQL:');
      console.log(createTable[0]['Create Table']);
    }
    
  } catch (error) {
    console.error('检查数据库结构时出错:', error);
  } finally {
    // 释放连接
    if (connection) connection.release();
    // 关闭连接池
    await pool.end();
    console.log('\n=== 数据库结构检查完成 ===');
  }
}

// 执行检查
checkDatabaseStructure().catch(console.error);

module.exports = { checkDatabaseStructure }; 