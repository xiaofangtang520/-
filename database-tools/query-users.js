/**
 * 用户数据查询工具
 * 用于分析用户信息和相关数据
 */

const mysql = require('mysql2/promise');
const { DB_CONFIG } = require('./db-config');

async function queryUsers() {
  console.log('=== 开始查询用户数据 ===');
  
  // 创建数据库连接池
  const pool = mysql.createPool(DB_CONFIG);
  let connection;
  
  try {
    // 获取连接
    connection = await pool.getConnection();
    
    // 查询用户总数
    const [countResult] = await connection.query('SELECT COUNT(*) as total FROM users');
    const total = countResult[0].total;
    console.log(`\n系统中共有 ${total} 个用户`);
    
    if (total > 0) {
      // 查询所有用户基本信息
      const [users] = await connection.query(`
        SELECT 
          id, username, email, created_at, 
          last_login_at,
          invitation_code_id, invited_by_id
        FROM users
        ORDER BY id
      `);
      
      console.log('\n用户列表:');
      users.forEach(user => {
        console.log(`\n用户 #${user.id}:`);
        console.log(`- 用户名: ${user.username}`);
        console.log(`- 邮箱: ${user.email || '未设置'}`);
        console.log(`- 注册时间: ${user.created_at}`);
        console.log(`- 最后登录: ${user.last_login_at || '从未登录'}`);
        console.log(`- 邀请码ID: ${user.invitation_code_id || '无'}`);
        console.log(`- 邀请人ID: ${user.invited_by_id || '无'}`);
      });
      
      // 检查user_profiles表是否存在
      const [tables] = await connection.query('SHOW TABLES LIKE "user_profiles"');
      const hasProfilesTable = tables.length > 0;
      
      if (hasProfilesTable) {
        // 联查用户资料
        const [profiles] = await connection.query(`
          SELECT u.id, u.username, p.*
          FROM users u
          LEFT JOIN user_profiles p ON u.id = p.user_id
          ORDER BY u.id
        `);
        
        console.log('\n用户详细资料:');
        profiles.forEach(profile => {
          console.log(`\n用户 ${profile.username} (ID: ${profile.id}) 的资料:`);
          if (profile.user_id) {
            console.log(`- 昵称: ${profile.nickname || '未设置'}`);
            console.log(`- 头像: ${profile.avatar || '未设置'}`);
            console.log(`- 性别: ${profile.gender || '未设置'}`);
            console.log(`- 生日: ${profile.birthday || '未设置'}`);
            console.log(`- 简介: ${profile.bio || '未设置'}`);
          } else {
            console.log('未创建个人资料');
          }
        });
      }
      
      // 检查用户登录情况
      if (total > 1) {
        // 最近登录的用户
        const [recentLogins] = await connection.query(`
          SELECT id, username, last_login_at
          FROM users
          WHERE last_login_at IS NOT NULL
          ORDER BY last_login_at DESC
          LIMIT 5
        `);
        
        console.log('\n最近登录的用户:');
        if (recentLogins.length > 0) {
          recentLogins.forEach(user => {
            console.log(`- ${user.username}: ${user.last_login_at}`);
          });
        } else {
          console.log('没有用户登录记录');
        }
        
        // 未登录的用户
        const [neverLogged] = await connection.query(`
          SELECT COUNT(*) as count
          FROM users
          WHERE last_login_at IS NULL
        `);
        
        console.log(`\n有 ${neverLogged[0].count} 个用户从未登录过`);
      }
      
      // 检查邀请关系
      const [invitations] = await connection.query(`
        SELECT 
          u.id, u.username, 
          inviter.id as inviter_id, inviter.username as inviter_name,
          (SELECT COUNT(*) FROM users WHERE invited_by_id = u.id) as invited_count
        FROM users u
        LEFT JOIN users inviter ON u.invited_by_id = inviter.id
        ORDER BY invited_count DESC
      `);
      
      console.log('\n用户邀请关系:');
      invitations.forEach(user => {
        if (user.inviter_id) {
          console.log(`- ${user.username} 被 ${user.inviter_name} 邀请`);
        } else {
          console.log(`- ${user.username} 没有邀请人`);
        }
        
        if (user.invited_count > 0) {
          console.log(`  └── 已邀请 ${user.invited_count} 个用户`);
        }
      });
    }
    
  } catch (error) {
    console.error('查询用户数据时出错:', error);
  } finally {
    // 释放连接
    if (connection) connection.release();
    // 关闭连接池
    await pool.end();
    console.log('\n=== 用户数据查询完成 ===');
  }
}

// 执行查询
queryUsers().catch(console.error);

module.exports = { queryUsers }; 