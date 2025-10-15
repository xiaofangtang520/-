require('dotenv').config();
const { sequelize, User, UserProfile } = require('../models');

/**
 * 修复用户资料关联
 * 为每个用户创建默认的资料记录
 */
async function fixUserProfiles() {
  try {
    console.log('开始修复用户资料关联...');
    console.log('数据库连接信息：', process.env.DB_HOST, process.env.DB_USER, process.env.DB_NAME);
    
    // 检查user_profiles表是否存在
    const [tables] = await sequelize.query(
      "SHOW TABLES LIKE 'user_profiles'"
    );
    
    if (tables.length === 0) {
      console.log('user_profiles表不存在，尝试创建...');
      
      // 创建user_profiles表
      await sequelize.query(`
        CREATE TABLE IF NOT EXISTS user_profiles (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id INT NOT NULL UNIQUE,
          nickname VARCHAR(50) NOT NULL DEFAULT '',
          bio TEXT,
          avatar VARCHAR(255),
          phone VARCHAR(20),
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
      `);
      
      console.log('user_profiles表创建完成');
    }
    
    // 查找所有用户
    const users = await User.findAll();
    console.log(`共找到${users.length}个用户`);
    
    // 为每个用户检查并创建资料
    let created = 0;
    for (const user of users) {
      // 检查用户是否已有资料
      const profile = await UserProfile.findOne({
        where: { user_id: user.id }
      });
      
      if (!profile) {
        // 创建默认资料
        await UserProfile.create({
          user_id: user.id,
          nickname: user.username, // 使用用户名作为默认昵称
          bio: '',
          avatar: '',
          phone: ''
        });
        
        created++;
      }
    }
    
    console.log(`已为${created}个用户创建默认资料`);
    console.log('用户资料关联修复完成!');
    
  } catch (error) {
    console.error('修复用户资料关联时出错:', error);
  } finally {
    // 关闭数据库连接
    await sequelize.close();
  }
}

// 执行修复函数
fixUserProfiles(); 