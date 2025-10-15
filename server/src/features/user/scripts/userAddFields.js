/**
 * 直接添加缺失的用户资料字段脚本
 * 使用原生SQL语句，避免Sequelize的模型定义问题
 */
require('dotenv').config();
const mysql = require('mysql2/promise');

async function addProfileFields() {
  // 创建数据库连接
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
  });

  try {
    console.log('开始添加用户资料表缺失字段...');

    // 检查表是否存在
    const [tables] = await connection.query(
      "SHOW TABLES LIKE 'user_profiles'"
    );

    if (tables.length === 0) {
      console.error('user_profiles表不存在，请先创建表');
      return;
    }

    // 获取现有字段
    const [columns] = await connection.query('DESCRIBE user_profiles');
    const columnNames = columns.map(col => col.Field);
    
    console.log('现有字段:', columnNames.join(', '));

    // 添加email字段
    if (!columnNames.includes('email')) {
      await connection.query(
        "ALTER TABLE user_profiles ADD COLUMN email VARCHAR(100) DEFAULT NULL COMMENT '邮箱地址'"
      );
      console.log('✅ 添加email字段成功');
    } else {
      console.log('⚠️ email字段已存在，跳过');
    }

    // 添加gender字段
    if (!columnNames.includes('gender')) {
      await connection.query(
        "ALTER TABLE user_profiles ADD COLUMN gender ENUM('male', 'female', 'other', 'prefer_not_to_say') NOT NULL DEFAULT 'prefer_not_to_say' COMMENT '性别'"
      );
      console.log('✅ 添加gender字段成功');
    } else {
      console.log('⚠️ gender字段已存在，跳过');
    }

    // 添加birthday字段
    if (!columnNames.includes('birthday')) {
      await connection.query(
        "ALTER TABLE user_profiles ADD COLUMN birthday DATE DEFAULT NULL COMMENT '生日'"
      );
      console.log('✅ 添加birthday字段成功');
    } else {
      console.log('⚠️ birthday字段已存在，跳过');
    }

    // 添加website字段
    if (!columnNames.includes('website')) {
      await connection.query(
        "ALTER TABLE user_profiles ADD COLUMN website VARCHAR(255) DEFAULT NULL COMMENT '个人网站'"
      );
      console.log('✅ 添加website字段成功');
    } else {
      console.log('⚠️ website字段已存在，跳过');
    }

    // 添加address字段
    if (!columnNames.includes('address')) {
      await connection.query(
        "ALTER TABLE user_profiles ADD COLUMN address TEXT DEFAULT NULL COMMENT '地址'"
      );
      console.log('✅ 添加address字段成功');
    } else {
      console.log('⚠️ address字段已存在，跳过');
    }

    console.log('✅ 所有字段添加完成');

    // 从users表复制email到user_profiles表
    console.log('将users表中的邮箱信息复制到user_profiles表...');
    await connection.query(`
      UPDATE user_profiles p
      JOIN users u ON p.user_id = u.id
      SET p.email = u.email
      WHERE p.email IS NULL AND u.email IS NOT NULL
    `);
    console.log('✅ 邮箱信息复制完成');

  } catch (error) {
    console.error('添加字段过程中出错:', error);
  } finally {
    // 关闭连接
    await connection.end();
  }
}

// 执行函数
addProfileFields().then(() => {
  console.log('脚本执行完毕');
}); 