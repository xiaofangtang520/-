'use strict';

/**
 * 用户资料表迁移脚本
 * 创建存储用户详细资料的表结构
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('user_profiles', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        comment: '主键ID'
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        unique: true,
        comment: '关联的用户ID',
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      nickname: {
        type: Sequelize.STRING(50),
        allowNull: false,
        comment: '用户昵称'
      },
      bio: {
        type: Sequelize.TEXT,
        allowNull: true,
        comment: '个人简介'
      },
      avatar: {
        type: Sequelize.STRING(255),
        allowNull: true,
        comment: '头像地址'
      },
      phone: {
        type: Sequelize.STRING(20),
        allowNull: true,
        comment: '手机号码',
        validate: {
          is: /^1[3-9]\d{9}$/
        }
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        comment: '创建时间'
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
        comment: '更新时间'
      }
    }, {
      charset: 'utf8mb4',
      collate: 'utf8mb4_unicode_ci',
      comment: '用户详细资料表'
    });

    // 创建索引
    await queryInterface.addIndex('user_profiles', ['user_id'], {
      name: 'user_profile_user_id',
      unique: true
    });
  },

  async down(queryInterface, Sequelize) {
    // 回滚操作：删除表
    await queryInterface.dropTable('user_profiles');
  }
}; 