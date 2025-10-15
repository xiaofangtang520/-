require('dotenv').config();
const { sequelize } = require('../models');
const fs = require('fs');
const path = require('path');

async function createPasswordResetsTable() {
  try {
    // 读取SQL文件
    const sqlPath = path.join(__dirname, '../../../../create-password-resets-table.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    // 执行SQL
    await sequelize.query(sql);

    console.log('password_resets表创建成功！');
  } catch (error) {
    console.error('创建password_resets表时出错:', error);
  } finally {
    // 关闭连接
    await sequelize.close();
  }
}

// 执行函数
createPasswordResetsTable(); 