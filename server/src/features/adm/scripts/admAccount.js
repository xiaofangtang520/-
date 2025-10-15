/**
 * 检查并重置管理员账户的脚本
 * 用于初始化或重置admin账户
 */
const { checkAndResetAdminAccount } = require('../services');

async function runAdminCheck() {
  try {
    await checkAndResetAdminAccount();
  } catch (error) {
    console.error('执行管理员账户检查时发生错误:', error);
  } finally {
    // 断开数据库连接
    const { sequelize } = require('../../../config/database');
    await sequelize.close();
    console.log('测试完成，数据库连接已关闭');
  }
}

// 执行检查
runAdminCheck(); 