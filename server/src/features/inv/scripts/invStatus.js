const { sequelize } = require('../models');

/**
 * 修复invitation_codes表结构，添加status列
 */
async function fixInvitationStatus() {
  try {
    console.log('开始修复invitation_codes表的status字段...');
    
    // 检查表是否存在
    const [tables] = await sequelize.query(
      "SHOW TABLES LIKE 'invitation_codes'"
    );
    
    if (tables.length === 0) {
      console.log('invitation_codes表不存在，请先运行迁移创建表');
      return;
    }
    
    // 检查status列是否存在
    const [statusColumns] = await sequelize.query(
      "SHOW COLUMNS FROM invitation_codes LIKE 'status'"
    );
    
    if (statusColumns.length > 0) {
      console.log('status列已存在，无需修复');
    } else {
      // 添加status列
      // 检查是否有is_used列
      const [isUsedColumns] = await sequelize.query(
        "SHOW COLUMNS FROM invitation_codes LIKE 'is_used'"
      );
      
      if (isUsedColumns.length > 0) {
        // 添加status列
        await sequelize.query(
          "ALTER TABLE invitation_codes ADD COLUMN status ENUM('active', 'used', 'expired') DEFAULT 'active' NOT NULL"
        );
        
        console.log('已添加status列');
        
        // 基于is_used更新status值
        await sequelize.query(
          "UPDATE invitation_codes SET status = CASE WHEN is_used = 1 THEN 'used' ELSE 'active' END"
        );
        
        console.log('已基于is_used更新status值');
      } else {
        // 如果没有is_used列，直接添加status列并设为active
        await sequelize.query(
          "ALTER TABLE invitation_codes ADD COLUMN status ENUM('active', 'used', 'expired') DEFAULT 'active' NOT NULL"
        );
        
        console.log('已添加status列并设置默认值为active');
      }
    }
    
    console.log('修复完成: invitation_codes表现在有status列');
  } catch (error) {
    console.error('修复invitation_codes表时出错:', error);
  } finally {
    // 关闭数据库连接
    await sequelize.close();
  }
}

// 执行修复函数
fixInvitationStatus(); 