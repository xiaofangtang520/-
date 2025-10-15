/**
 * 检查数据库表结构的脚本
 */
const { checkDatabaseSchema } = require('../../../services/databaseService');

async function runTableCheck() {
  try {
    await checkDatabaseSchema();
  } catch (error) {
    console.error('执行数据库表检查时发生错误:', error);
  } finally {
    // 断开数据库连接
    const { sequelize } = require('../../../config/database');
    await sequelize.close();
    console.log('测试完成，数据库连接已关闭');
  }
}

// 执行检查
runTableCheck(); 