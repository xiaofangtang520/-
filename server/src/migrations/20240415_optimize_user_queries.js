'use strict';

/**
 * 优化用户相关查询
 * 为用户表和登录历史表添加索引，提高查询性能
 */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    // 检查并添加username索引（如果不存在）
    const usernameIndexExists = await queryInterface.showIndex('users')
      .then(indexes => indexes.some(index => index.name === 'idx_users_username'));
    
    if (!usernameIndexExists) {
      await queryInterface.addIndex('users', ['username'], {
        name: 'idx_users_username',
        unique: true
      });
    }

    // 检查并添加email索引（如果不存在）
    const emailIndexExists = await queryInterface.showIndex('users')
      .then(indexes => indexes.some(index => index.name === 'idx_users_email'));
    
    if (!emailIndexExists) {
      await queryInterface.addIndex('users', ['email'], {
        name: 'idx_users_email',
        unique: true
      });
    }

    // 在login_history表添加索引优化查询
    try {
      // 检查表是否存在
      await queryInterface.describeTable('login_history');
      
      // 为登录时间添加索引
      const loginTimeIndexExists = await queryInterface.showIndex('login_history')
        .then(indexes => indexes.some(index => index.name === 'idx_login_history_login_time'));
      
      if (!loginTimeIndexExists) {
        await queryInterface.addIndex('login_history', ['login_time'], {
          name: 'idx_login_history_login_time'
        });
      }
      
      // 为user_id添加索引（如果不存在）
      const userIdIndexExists = await queryInterface.showIndex('login_history')
        .then(indexes => indexes.some(index => index.name === 'idx_login_history_user_id'));
      
      if (!userIdIndexExists) {
        await queryInterface.addIndex('login_history', ['user_id'], {
          name: 'idx_login_history_user_id'
        });
      }
      
      // 添加复合索引，优化按用户和时间查询
      const compositeIndexExists = await queryInterface.showIndex('login_history')
        .then(indexes => indexes.some(index => index.name === 'idx_login_history_user_time'));
      
      if (!compositeIndexExists) {
        await queryInterface.addIndex('login_history', ['user_id', 'login_time'], {
          name: 'idx_login_history_user_time'
        });
      }
      
    } catch (error) {
      // 如果表不存在，跳过相关索引创建
      console.log('登录历史表不存在，跳过索引创建');
    }
  },

  down: async (queryInterface, Sequelize) => {
    // 移除用户表索引
    await queryInterface.removeIndex('users', 'idx_users_username').catch(() => {});
    await queryInterface.removeIndex('users', 'idx_users_email').catch(() => {});
    
    // 移除登录历史表索引（如果表存在）
    try {
      await queryInterface.describeTable('login_history');
      await queryInterface.removeIndex('login_history', 'idx_login_history_login_time').catch(() => {});
      await queryInterface.removeIndex('login_history', 'idx_login_history_user_id').catch(() => {});
      await queryInterface.removeIndex('login_history', 'idx_login_history_user_time').catch(() => {});
    } catch (error) {
      // 表不存在，无需操作
    }
  }
}; 