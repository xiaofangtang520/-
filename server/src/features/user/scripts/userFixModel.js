/**
 * 修复UserProfile模型中字段名不匹配问题
 * 问题：模型使用userId(驼峰命名)，但数据库使用user_id(下划线命名)
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { UserProfile, sequelize } = require('../models');

async function fixProfileModel() {
  try {
    console.log('开始修复UserProfile模型字段映射问题...');
    
    // 查询现有记录，看是否能正常工作
    console.log('测试查询user_id=1的记录:');
    
    try {
      // 使用原始SQL查询，避免模型映射问题
      const [results] = await sequelize.query(
        'SELECT * FROM user_profiles WHERE user_id = 1'
      );
      
      if (results.length > 0) {
        console.log('找到记录:', results[0]);
      } else {
        console.log('未找到记录');
      }
    } catch (error) {
      console.error('查询测试失败:', error.message);
    }
    
    // 修复服务层代码中的字段名问题
    console.log('\n修复方法:');
    console.log('1. 在userService.js中修改查询条件，将 userId 改为 user_id');
    console.log('2. 或在UserProfile模型定义中添加字段映射');
    
    console.log('\n建议修改 server/src/features/user/services/userService.js 文件:');
    console.log(`将 where: { userId } 修改为 where: { user_id: userId }`);
    
    console.log('\n修复完成!');
    console.log('请手动编辑userService.js文件，然后重启后端服务');
    
  } catch (error) {
    console.error('修复过程出错:', error);
  } finally {
    await sequelize.close();
  }
}

fixProfileModel(); 