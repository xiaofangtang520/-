const { sequelize } = require('../models');

/**
 * 修复invitation_codes表结构，添加inviterId列与created_by_id同步
 */
async function fixInvitationCodesTable() {
  try {
    console.log('开始修复invitation_codes表...');
    
    // 检查表是否存在
    const [tables] = await sequelize.query(
      "SHOW TABLES LIKE 'invitation_codes'"
    );
    
    if (tables.length === 0) {
      console.log('invitation_codes表不存在，请先运行迁移创建表');
      return;
    }
    
    // 检查inviterId列是否存在
    const [inviterIdColumns] = await sequelize.query(
      "SHOW COLUMNS FROM invitation_codes LIKE 'inviterId'"
    );
    
    if (inviterIdColumns.length > 0) {
      console.log('inviterId列已存在，无需修复');
    } else {
      // 添加inviterId列
      await sequelize.query(
        "ALTER TABLE invitation_codes ADD COLUMN inviterId INT"
      );
      
      console.log('已添加inviterId列');
      
      // 检查created_by_id列是否存在
      const [createdByColumns] = await sequelize.query(
        "SHOW COLUMNS FROM invitation_codes LIKE 'created_by'"
      );
      
      if (createdByColumns.length > 0) {
        // 从created_by复制数据到inviterId
        await sequelize.query(
          "UPDATE invitation_codes SET inviterId = created_by"
        );
        
        console.log('已将created_by数据复制到inviterId');
        
        // 添加外键约束
        await sequelize.query(
          "ALTER TABLE invitation_codes ADD CONSTRAINT fk_invitation_codes_inviter_id FOREIGN KEY (inviterId) REFERENCES users(id)"
        );
        
        console.log('已添加inviterId外键约束');
      } else {
        console.log('注意: created_by列不存在，无法复制数据');
      }
    }
    
    console.log('修复完成: invitation_codes表现在有inviterId列');
  } catch (error) {
    console.error('修复invitation_codes表时出错:', error);
  } finally {
    // 关闭数据库连接
    await sequelize.close();
  }
}

// 执行修复函数
fixInvitationCodesTable(); 