const { User, sequelize } = require('../models');
const { hashPassword } = require('../../login/utils/passwordUtils');

async function createTestUser() {
  console.log('开始检查/创建测试用户...');

  try {
    // 检查是否已有用户
    const users = await User.findAll();
    console.log(`数据库中已有 ${users.length} 个用户:`);
    users.forEach(user => {
      console.log(`- ID: ${user.id}, 用户名: ${user.username}`);
    });

    // 如果没有用户，创建测试用户
    if (users.length === 0) {
      console.log('没有找到用户，正在创建测试用户...');
      
      const testUsername = 'admin';
      const testPassword = 'admin123';
      
      // 加密密码
      const hashedPassword = await hashPassword(testPassword);
      
      // 创建用户
      const newUser = await User.create({
        username: testUsername,
        password: hashedPassword,
        email: 'admin@example.com',
        role: 'admin'
      });
      
      console.log('测试用户创建成功:');
      console.log(`- ID: ${newUser.id}`);
      console.log(`- 用户名: ${newUser.username}`);
      console.log(`- 密码: ${testPassword} (明文密码仅在此显示一次)`);
    } else {
      console.log('已有用户存在，无需创建测试用户');
    }
  } catch (error) {
    console.error('创建测试用户时出错:', error);
  } finally {
    // 关闭数据库连接
    await sequelize.close();
  }

  process.exit(0);
}

// 执行函数
createTestUser(); 