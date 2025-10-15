require('dotenv').config();
const { sequelize } = require('../../../config/database');
const { v4: uuidv4 } = require('uuid');

function generateRandomCode() {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return code;
}

async function createInvitationCodes() {
  try {
    console.log('正在连接数据库...');
    await sequelize.authenticate();
    console.log('数据库连接成功!');
    
    // 查询admin用户ID
    const [users] = await sequelize.query('SELECT id FROM users WHERE username = "admin" LIMIT 1');
    if (users.length === 0) {
      console.error('未找到admin用户');
      return;
    }
    
    const adminId = users[0].id;
    console.log(`找到admin用户(ID: ${adminId})`);
    
    // 生成5个邀请码
    for (let i = 0; i < 5; i++) {
      const id = uuidv4();
      const code = generateRandomCode();
      const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
      
      // 直接使用SQL插入数据
      await sequelize.query(`
        INSERT INTO invitation_codes (
          id, code, status, usageLimit, usageCount, 
          createdById, description, createdAt, updatedAt
        ) VALUES (
          ?, ?, 'active', 1, 0, 
          ?, ?, ?, ?
        )
      `, {
        replacements: [
          id, 
          code, 
          adminId, 
          `管理员生成的邀请码 #${i+1}`,
          now,
          now
        ]
      });
      
      console.log(`创建邀请码成功: ${code} (ID: ${id})`);
    }
    
    // 查询所有邀请码
    const [codes] = await sequelize.query('SELECT * FROM invitation_codes');
    console.log('\n所有邀请码:');
    codes.forEach(code => {
      console.log(`- ID: ${code.id}, 码: ${code.code}, 状态: ${code.status}, 创建者ID: ${code.createdById}`);
    });
    
    await sequelize.close();
    console.log('\n操作完成!');
  } catch (error) {
    console.error('创建邀请码出错:', error);
  }
}

createInvitationCodes(); 