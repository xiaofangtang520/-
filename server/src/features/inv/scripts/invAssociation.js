const { sequelize, InvitationCode, User } = require('../models');

/**
 * 修复模型关联
 */
async function fixModelAssociations() {
  try {
    console.log('开始修复模型关联...');
    
    // 重新定义InvitationCode与User的关联关系
    console.log('重新定义InvitationCode与User的关联关系');
    
    // 解除现有关联
    if (InvitationCode.associations) {
      console.log('解除现有关联');
      delete InvitationCode.associations.createdBy;
    }
    
    // 重新建立关联
    InvitationCode.belongsTo(User, { 
      foreignKey: 'inviterId',  // 使用新添加的列
      as: 'createdBy'
    });
    
    console.log('模型关联已修复');
    console.log('请重启应用以使修改生效');
    
  } catch (error) {
    console.error('修复模型关联时出错:', error);
  } finally {
    await sequelize.close();
  }
}

// 执行修复
fixModelAssociations(); 