/**
 * 管理员邀请功能 - 邀请记录检查脚本
 * 用于检查邀请记录及关联用户数据
 */
require('dotenv').config();
const { sequelize } = require('../../../config/database');
const { QueryTypes } = require('sequelize');

async function checkInvitationRecords() {
  try {
    console.log('连接数据库...');
    
    // 执行原始SQL查询来获取invitation_records表中的所有记录
    const records = await sequelize.query(
      'SELECT * FROM invitation_records', 
      { type: QueryTypes.SELECT }
    );
    
    console.log('查询结果:');
    console.log(records);
    console.log('记录数量:', records.length);
    
    // 查询admin用户ID
    const adminUser = await sequelize.query(
      'SELECT id, username FROM users WHERE username = ?',
      {
        replacements: ['admin'],
        type: QueryTypes.SELECT
      }
    );
    
    console.log('Admin用户信息:');
    console.log(adminUser);
    
    // 如果找到admin用户，查询其邀请记录
    if (adminUser && adminUser.length > 0) {
      const adminId = adminUser[0].id;
      console.log(`查询admin用户(ID: ${adminId})的邀请记录`);
      
      const adminInvitations = await sequelize.query(
        'SELECT * FROM invitation_records WHERE inviter_id = ?',
        {
          replacements: [adminId],
          type: QueryTypes.SELECT
        }
      );
      
      console.log('Admin的邀请记录:');
      console.log(adminInvitations);
      console.log('记录数量:', adminInvitations.length);
      
      // 如果admin有邀请记录，查询被邀请用户的信息
      if (adminInvitations.length > 0) {
        const invitedIds = adminInvitations.map(record => record.invited_id);
        console.log('被邀请用户IDs:', invitedIds);
        
        const invitedUsers = await sequelize.query(
          'SELECT id, username, created_at FROM users WHERE id IN (?)',
          {
            replacements: [invitedIds],
            type: QueryTypes.SELECT
          }
        );
        
        console.log('被邀请用户信息:');
        console.log(invitedUsers);
      }
    }
    
    await sequelize.close();
    console.log('数据库连接已关闭');
  } catch (error) {
    console.error('查询失败:', error);
    try {
      await sequelize.close();
    } catch (e) {
      console.error('关闭数据库连接失败:', e);
    }
  }
}

// 导出检查函数供其他模块使用
module.exports = {
  checkInvitationRecords
};

// 如果直接运行脚本，则执行检查
if (require.main === module) {
  checkInvitationRecords();
} 