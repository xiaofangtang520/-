'use strict';

/**
 * 修复用户邀请相关字段
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      // 从user_invitation_codes表中删除错误添加的字段
      await queryInterface.removeColumn('user_invitation_codes', 'invitation_code_id');
      await queryInterface.removeColumn('user_invitation_codes', 'invited_by_id');
      await queryInterface.removeColumn('user_invitation_codes', 'created_at');
      await queryInterface.removeColumn('user_invitation_codes', 'updated_at');

      // 在users表中添加缺失的字段
      await queryInterface.addColumn('users', 'invitation_code_id', {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'invitation_codes',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      });

      // 添加索引
      await queryInterface.addIndex('users', ['invitation_code_id'], {
        name: 'idx_users_invitation_code'
      });

    } catch (err) {
      if (err.original?.code === 'ER_DUP_FIELDNAME') {
        console.log('字段已存在，跳过添加');
      } else {
        console.error('修复字段时出错：', err);
        throw err;
      }
    }
  },

  async down(queryInterface, Sequelize) {
    try {
      // 删除users表中的字段和索引
      await queryInterface.removeIndex('users', 'idx_users_invitation_code');
      await queryInterface.removeColumn('users', 'invitation_code_id');

      // 恢复user_invitation_codes表中的字段
      await queryInterface.addColumn('user_invitation_codes', 'invitation_code_id', {
        type: Sequelize.INTEGER,
        allowNull: true
      });
      await queryInterface.addColumn('user_invitation_codes', 'invited_by_id', {
        type: Sequelize.INTEGER,
        allowNull: true
      });
      await queryInterface.addColumn('user_invitation_codes', 'created_at', {
        type: Sequelize.DATE,
        allowNull: true
      });
      await queryInterface.addColumn('user_invitation_codes', 'updated_at', {
        type: Sequelize.DATE,
        allowNull: true
      });
    } catch (err) {
      console.error('恢复字段时出错：', err);
      throw err;
    }
  }
}; 