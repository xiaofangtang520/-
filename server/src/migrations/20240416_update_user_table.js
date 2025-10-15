'use strict';

/**
 * 更新用户表结构
 * 添加最后登录时间字段
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      // 检查字段是否已存在
      const tableInfo = await queryInterface.describeTable('users');
      
      // 如果字段不存在，则添加
      if (!tableInfo.last_login_at) {
        await queryInterface.addColumn('users', 'last_login_at', {
          type: Sequelize.DATE,
          allowNull: true,
          comment: '最后登录时间'
        });
        
        // 添加索引以优化查询
        await queryInterface.addIndex('users', ['last_login_at'], {
          name: 'idx_users_last_login_at'
        });
      }
    } catch (error) {
      console.error('更新用户表失败:', error);
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    try {
      // 检查字段是否存在
      const tableInfo = await queryInterface.describeTable('users');
      
      // 如果字段存在，则删除
      if (tableInfo.last_login_at) {
        // 先删除索引
        await queryInterface.removeIndex('users', 'idx_users_last_login_at');
        
        // 再删除字段
        await queryInterface.removeColumn('users', 'last_login_at');
      }
    } catch (error) {
      console.error('回滚用户表更新失败:', error);
      throw error;
    }
  }
}; 