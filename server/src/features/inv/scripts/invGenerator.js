const { sequelize } = require('../../../config/database');
const { User, InvitationCode } = require('../models');
require('dotenv').config();

/**
 * 生成随机邀请码
 * @returns {string} 随机生成的邀请码
 */
function generateRandomCode() {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return code;
}

async function main() {
  try {
    console.log('正在创建邀请码...');
    
    // 获取管理员用户
    const admin = await User.findOne({ where: { username: 'admin' } });
    
    if (!admin) {
      console.error('找不到管理员用户');
      process.exit(1);
    }
    
    console.log('找到管理员用户:', admin.id, admin.username);
    
    // 生成5个邀请码
    const codes = [];
    for (let i = 0; i < 5; i++) {
      const code = generateRandomCode();
      const invitationCode = await InvitationCode.create({
        code,
        status: 'active',
        usageLimit: 1,
        usageCount: 0,
        createdById: admin.id,
        inviterId: admin.id,
        description: `管理员生成的邀请码 #${i+1}`
      });
      
      codes.push(invitationCode);
      console.log(`创建邀请码: ${code}`);
    }
    
    // 查询所有邀请码
    const allCodes = await InvitationCode.findAll();
    console.log('\n所有邀请码:');
    allCodes.forEach(code => {
      console.log(`ID: ${code.id}, 邀请码: ${code.code}, 状态: ${code.status}, 创建者ID: ${code.createdById}`);
    });
    
    console.log('\n邀请码创建完成。');
    
    // 关闭数据库连接
    await sequelize.close();
  } catch (error) {
    console.error('创建邀请码时出错:', error);
    process.exit(1);
  }
}

main(); 