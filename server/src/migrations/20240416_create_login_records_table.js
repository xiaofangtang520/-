'use strict';

/**
 * 登录记录表迁移脚本
 * 创建存储用户登录历史的表结构
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('login_records', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        comment: '主键ID'
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        comment: '关联的用户ID',
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      login_time: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        comment: '登录时间'
      },
      ip_address: {
        type: Sequelize.STRING(50),
        allowNull: false,
        comment: 'IP地址'
      },
      user_agent: {
        type: Sequelize.TEXT,
        allowNull: false,
        comment: '用户代理字符串'
      },
      device: {
        type: Sequelize.STRING(100),
        allowNull: true,
        comment: '设备类型'
      },
      location: {
        type: Sequelize.STRING(100),
        allowNull: true,
        comment: '登录地点'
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
      comment: '用户登录记录表'
    });

    // 创建复合索引
    await queryInterface.addIndex('login_records', ['user_id', 'login_time'], {
      name: 'login_records_user_id_login_time'
    });

    // 单独为user_id添加索引以优化外键查询
    await queryInterface.addIndex('login_records', ['user_id'], {
      name: 'login_records_user_id'
    });

    // 为login_time添加索引以便按时间查询
    await queryInterface.addIndex('login_records', ['login_time'], {
      name: 'login_records_login_time'
    });
  },

  async down(queryInterface, Sequelize) {
    // 回滚操作：删除表
    await queryInterface.dropTable('login_records');
  }
}; 