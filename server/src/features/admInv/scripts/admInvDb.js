/**
 * 管理员邀请功能 - 数据库检查脚本
 * 用于检查user_invitation_codes表的结构和数据
 */
const { sequelize } = require('../../../config/database');

async function checkInvitationCodesDatabase() {
  try {
    console.log('正在连接数据库...');
    await sequelize.authenticate();
    console.log('数据库连接成功!');
    
    // 查看所有表
    console.log('\n所有数据库表:');
    const [tables] = await sequelize.query('SHOW TABLES');
    tables.forEach(table => {
      console.log(`- ${Object.values(table)[0]}`);
    });
    
    // 检查user_invitation_codes表
    console.log('\n检查user_invitation_codes表:');
    try {
      const [result] = await sequelize.query('DESCRIBE user_invitation_codes');
      console.log('user_invitation_codes表结构:');
      result.forEach(column => {
        console.log(`- ${column.Field}: ${column.Type} (${column.Null === 'YES' ? '可为空' : '非空'})`);
      });
      
      const [rows] = await sequelize.query('SELECT * FROM user_invitation_codes LIMIT 10');
      console.log('\nuser_invitation_codes表数据:');
      rows.forEach(row => {
        console.log(row);
      });
    } catch (error) {
      console.error('无法查询user_invitation_codes表:', error.message);
    }
    
    // 结束连接
    await sequelize.close();
  } catch (error) {
    console.error('数据库检查失败:', error);
  }
}

// 导出检查函数供其他模块使用
module.exports = {
  checkInvitationCodesDatabase
};

// 如果直接运行脚本，则执行检查
if (require.main === module) {
  checkInvitationCodesDatabase();
} 