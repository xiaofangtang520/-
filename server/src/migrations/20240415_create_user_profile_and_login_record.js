'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // 创建用户资料表
    await queryInterface.createTable('user_profiles', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        unique: true,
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
        defaultValue: ''
      },
      bio: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      avatar: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      phone: {
        type: Sequelize.STRING(20),
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // 创建登录记录表
    await queryInterface.createTable('login_records', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      loginTime: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      ipAddress: {
        type: Sequelize.STRING(50),
        allowNull: false
      },
      userAgent: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      device: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      location: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // 创建索引
    await queryInterface.addIndex('user_profiles', ['userId']);
    await queryInterface.addIndex('login_records', ['userId']);
    await queryInterface.addIndex('login_records', ['loginTime']);
  },

  down: async (queryInterface, Sequelize) => {
    // 删除表
    await queryInterface.dropTable('login_records');
    await queryInterface.dropTable('user_profiles');
  }
}; 