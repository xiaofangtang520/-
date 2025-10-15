const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  dialect: 'mysql',
  logging: false
});

async function checkDatabase() {
  try {
    // 测试连接
    await sequelize.authenticate();
    console.log('数据库连接成功！\n');

    // 获取所有表
    const [results] = await sequelize.query('SHOW TABLES');
    console.log('数据库中的表：');
    results.forEach(row => {
      console.log(`- ${Object.values(row)[0]}`);
    });
    console.log('\n');

    // 检查每个表的结构
    for (const row of results) {
      const tableName = Object.values(row)[0];
      console.log(`\n表 ${tableName} 的结构：`);
      const [columns] = await sequelize.query(`DESCRIBE ${tableName}`);
      columns.forEach(column => {
        console.log(`- ${column.Field}: ${column.Type} ${column.Null === 'NO' ? 'NOT NULL' : ''} ${column.Key ? `(${column.Key})` : ''}`);
      });
    }

    // 检查系统公告表数据
    console.log('\n系统公告表数据：');
    const [notices] = await sequelize.query('SELECT * FROM system_notices');
    notices.forEach(notice => {
      console.log(`\n公告ID: ${notice.id}`);
      console.log(`标题: ${notice.title}`);
      console.log(`重要性: ${notice.importance}`);
      console.log(`状态: ${notice.active ? '激活' : '未激活'}`);
      console.log(`开始时间: ${notice.start_date}`);
      console.log(`结束时间: ${notice.end_date}`);
    });

    // 检查用户表数据
    console.log('\n用户表数据：');
    const [users] = await sequelize.query('SELECT id, username, email, created_at FROM users');
    users.forEach(user => {
      console.log(`\n用户ID: ${user.id}`);
      console.log(`用户名: ${user.username}`);
      console.log(`邮箱: ${user.email}`);
      console.log(`创建时间: ${user.created_at}`);
    });

  } catch (error) {
    console.error('数据库检查失败：', error);
  } finally {
    await sequelize.close();
  }
}

checkDatabase(); 