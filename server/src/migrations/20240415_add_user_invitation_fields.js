'use strict';

/**
 * 添加用户邀请相关字段
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      // 添加邀请码ID字段
      await queryInterface.addColumn('users', 'invitation_code_id', {
        type: Sequelize.UUID,
        allowNull: true,
        references: {
          model: 'invitation_codes',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      });

      // 添加邀请人ID字段
      await queryInterface.addColumn('users', 'invited_by_id', {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      });

      // 添加索引
      await queryInterface.addIndex('users', ['invitation_code_id'], {
        name: 'idx_users_invitation_code'
      });

      await queryInterface.addIndex('users', ['invited_by_id'], {
        name: 'idx_users_invited_by'
      });

    } catch (err) {
      console.error('添加字段时出错：', err);
      throw err;
    }
  },

  async down(queryInterface, Sequelize) {
    try {
      // 删除索引
      await queryInterface.removeIndex('users', 'idx_users_invitation_code');
      await queryInterface.removeIndex('users', 'idx_users_invited_by');

      // 删除字段
      await queryInterface.removeColumn('users', 'invitation_code_id');
      await queryInterface.removeColumn('users', 'invited_by_id');
    } catch (err) {
      console.error('删除字段时出错：', err);
      throw err;
    }
  }
}; 