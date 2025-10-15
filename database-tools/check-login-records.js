/**
 * 登录记录查询工具
 * 分析login_records表中的数据
 */

const mysql = require('mysql2/promise');
const { DB_CONFIG } = require('./db-config');

async function checkLoginRecords() {
  console.log('=== 开始查询登录记录 ===');
  
  // 创建数据库连接池
  const pool = mysql.createPool(DB_CONFIG);
  let connection;
  
  try {
    // 获取连接
    connection = await pool.getConnection();
    
    // 检查表是否存在
    const [tables] = await connection.query('SHOW TABLES LIKE "login_records"');
    if (tables.length === 0) {
      console.log('登录记录表不存在！');
      return;
    }
    
    // 获取表结构
    console.log('\n表结构:');
    const [columns] = await connection.query('DESCRIBE login_records');
    columns.forEach(column => {
      console.log(`- ${column.Field}: ${column.Type} ${column.Null === 'YES' ? '可为空' : '不可为空'}`);
    });
    
    // 查询记录总数
    const [countResult] = await connection.query('SELECT COUNT(*) as total FROM login_records');
    const total = countResult[0].total;
    console.log(`\n共有 ${total} 条登录记录`);
    
    // 如果有记录，查询最近的10条记录
    if (total > 0) {
      const [records] = await connection.query(`
        SELECT lr.*, u.username 
        FROM login_records lr
        LEFT JOIN users u ON lr.user_id = u.id
        ORDER BY lr.login_time DESC
        LIMIT 10
      `);
      
      console.log('\n最近10条登录记录:');
      records.forEach((record, index) => {
        console.log(`\n记录 #${index + 1}:`);
        console.log(`- ID: ${record.id}`);
        console.log(`- 用户ID: ${record.user_id} (${record.username || '未知用户'})`);
        console.log(`- 登录时间: ${record.login_time}`);
        console.log(`- IP地址: ${record.ip_address}`);
        console.log(`- 设备: ${record.device || '未知'}`);
      });
      
      // 查询按设备类型统计
      const [deviceStats] = await connection.query(`
        SELECT device, COUNT(*) as count 
        FROM login_records 
        GROUP BY device 
        ORDER BY count DESC
      `);
      
      console.log('\n设备类型统计:');
      deviceStats.forEach(stat => {
        console.log(`- ${stat.device || '未知'}: ${stat.count}次`);
      });
      
      // 查询最近7天的登录量
      const [dailyStats] = await connection.query(`
        SELECT 
          DATE(login_time) as login_date, 
          COUNT(*) as count 
        FROM login_records 
        WHERE login_time > DATE_SUB(NOW(), INTERVAL 7 DAY) 
        GROUP BY login_date 
        ORDER BY login_date
      `);
      
      console.log('\n最近7天登录统计:');
      dailyStats.forEach(day => {
        console.log(`- ${day.login_date}: ${day.count}次登录`);
      });
    } else {
      console.log('\n尝试测试插入一条记录...');
      
      // 检查users表是否有记录
      const [users] = await connection.query('SELECT id FROM users LIMIT 1');
      if (users.length === 0) {
        console.log('没有用户记录，无法插入测试数据');
        return;
      }
      
      // 尝试插入测试记录
      try {
        await connection.query(`
          INSERT INTO login_records (
            user_id, login_time, ip_address, user_agent, device
          ) VALUES (
            ?, NOW(), '127.0.0.1', 'Database Test Tool', 'Test'
          )
        `, [users[0].id]);
        
        console.log('测试记录插入成功');
        
        // 检索新插入的记录
        const [testRecord] = await connection.query(`
          SELECT * FROM login_records 
          ORDER BY id DESC 
          LIMIT 1
        `);
        
        console.log('插入的测试记录:', testRecord[0]);
        
        // 删除测试记录
        await connection.query('DELETE FROM login_records WHERE id = ?', [testRecord[0].id]);
        console.log('测试记录已删除');
      } catch (err) {
        console.error('插入测试记录失败:', err.message);
      }
    }
    
  } catch (error) {
    console.error('检查登录记录时出错:', error);
  } finally {
    // 释放连接
    if (connection) connection.release();
    // 关闭连接池
    await pool.end();
    console.log('\n=== 登录记录查询完成 ===');
  }
}

// 执行查询
checkLoginRecords().catch(console.error);

module.exports = { checkLoginRecords }; 