/**
 * 管理员邀请功能 - 邀请码检查脚本
 * 用于检查user_invitation_codes表的结构和数据
 */
const { sequelize } = require('../../../config/database');

async function checkUserInvitationCodes() {
  try {
    console.log('正在连接数据库...');
    await sequelize.authenticate();
    console.log('数据库连接成功!');
    
    // 检查user_invitation_codes表结构
    console.log('\n检查user_invitation_codes表结构:');
    const [structure] = await sequelize.query('DESCRIBE user_invitation_codes');
    structure.forEach(column => {
      console.log(`- ${column.Field}: ${column.Type} (${column.Null === 'YES' ? '可为空' : '非空'}) ${column.Key === 'PRI' ? '(主键)' : ''}`);
    });
    
    // 获取user_invitation_codes表数据
    console.log('\n查询user_invitation_codes表数据:');
    const [records] = await sequelize.query('SELECT * FROM user_invitation_codes');
    
    if (records.length === 0) {
      console.log('表中没有数据');
    } else {
      console.log(`表中共有 ${records.length} 条记录:`);
      records.forEach((record, index) => {
        console.log(`\n记录 #${index + 1}:`);
        for (const [key, value] of Object.entries(record)) {
          console.log(`  ${key}: ${value}`);
        }
      });
    }
    
    // 检查索引
    console.log('\n查询user_invitation_codes表索引:');
    const [indexes] = await sequelize.query('SHOW INDEX FROM user_invitation_codes');
    indexes.forEach(index => {
      console.log(`- ${index.Key_name}: ${index.Column_name} (${index.Non_unique === 0 ? '唯一' : '非唯一'})`);
    });
    
    await sequelize.close();
    console.log('\n检查完成!');
  } catch (error) {
    console.error('检查失败:', error);
  }
}

// 导出检查函数供其他模块使用
module.exports = {
  checkUserInvitationCodes
};

// 如果直接运行脚本，则执行检查
if (require.main === module) {
  checkUserInvitationCodes();
} 