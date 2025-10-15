/**
 * 更新admin用户密码脚本
 * 将admin用户的密码重置为123456
 */
require('dotenv').config();
const bcrypt = require('bcrypt');
const readline = require('readline');
const { User, sequelize } = require('../models');
const { hashPassword } = require('../../login/utils/passwordUtils');

async function updateAdminPassword() {
  try {
    console.log('开始更新admin用户密码...');
    
    // 查找admin用户
    const admin = await User.findOne({ 
      where: { username: 'admin' },
      attributes: ['id', 'username', 'password']
    });
    
    if (!admin) {
      console.error('未找到admin用户!');
      return;
    }
    
    console.log(`找到admin用户，ID: ${admin.id}`);
    console.log(`当前密码哈希: ${admin.password}`);
    
    // 生成新密码哈希
    const newPassword = '123456';
    const hashedPassword = await hashPassword(newPassword);
    
    // 更新用户密码
    await admin.update({ password: hashedPassword });
    
    console.log(`密码更新成功! 新密码: ${newPassword}`);
    console.log(`新密码哈希: ${hashedPassword}`);
    
  } catch (error) {
    console.error('更新密码时发生错误:', error);
  } finally {
    // 关闭数据库连接
    await sequelize.close();
  }
}

// 执行更新
updateAdminPassword(); 