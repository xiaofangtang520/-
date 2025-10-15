/**
 * 管理员账户服务
 * 处理管理员账户的创建、检查和重置功能
 */
const db = require('../../inv/utils/invCoreDb');
const bcrypt = require('bcryptjs');

/**
 * 检查admin用户是否存在，不存在则创建，存在则重置密码
 * @returns {Promise<Object>} 结果信息
 */
async function checkAndResetAdminAccount() {
  try {
    console.log('测试数据库连接...');
    await db.sequelize.authenticate();
    console.log('数据库连接成功!');
    
    console.log('查询admin用户...');
    const [users] = await db.sequelize.query(
      "SELECT * FROM users WHERE username = 'admin'"
    );
    
    if (users.length === 0) {
      console.log('未找到admin用户');
      
      // 创建admin用户
      console.log('尝试创建admin用户...');
      const password = '123456';
      const salt = await bcrypt.genSalt(12);
      const hashedPassword = await bcrypt.hash(password, salt);
      
      await db.sequelize.query(
        `INSERT INTO users (username, password, created_at, updated_at) 
         VALUES ('admin', ?, NOW(), NOW())`,
        {
          replacements: [hashedPassword]
        }
      );
      
      console.log('创建admin用户成功!');
      console.log(`用户名: admin`);
      console.log(`密码: ${password}`);
      console.log(`密码哈希: ${hashedPassword}`);
      
      return {
        created: true,
        username: 'admin',
        password: password
      };
    } else {
      const user = users[0];
      console.log('找到admin用户:');
      console.log(user);
      
      // 重置admin密码
      console.log('尝试重置admin密码...');
      const password = '123456';
      const salt = await bcrypt.genSalt(12);
      const hashedPassword = await bcrypt.hash(password, salt);
      
      await db.sequelize.query(
        `UPDATE users SET password = ? WHERE username = 'admin'`,
        {
          replacements: [hashedPassword]
        }
      );
      
      console.log('admin密码重置成功!');
      console.log(`用户名: admin`);
      console.log(`密码: ${password}`);
      console.log(`新密码哈希: ${hashedPassword}`);
      
      return {
        reset: true,
        username: 'admin',
        password: password
      };
    }
  } catch (error) {
    console.error('执行过程中发生错误:', error);
    throw error;
  }
}

module.exports = {
  checkAndResetAdminAccount
}; 