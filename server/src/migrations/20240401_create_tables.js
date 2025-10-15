'use strict';

const { DataTypes } = require('sequelize');

module.exports = {
  /**
   * 创建数据表
   * @param {Object} queryInterface Sequelize查询接口
   * @param {Object} Sequelize Sequelize构造函数
   * @returns {Promise} 迁移执行结果
   */
  up: async (queryInterface, Sequelize) => {
    // 创建用户表
    await queryInterface.createTable('users', {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },
      username: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false
      },
      invitationCodeId: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
          model: 'invitation_codes',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      invitedById: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      lastLoginAt: {
        type: DataTypes.DATE,
        allowNull: true
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false
      }
    });

    // 创建邀请码表
    await queryInterface.createTable('invitation_codes', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
      },
      code: {
        type: DataTypes.STRING(16),
        allowNull: false,
        unique: true
      },
      status: {
        type: DataTypes.ENUM('active', 'used', 'expired'),
        defaultValue: 'active',
        allowNull: false
      },
      usageLimit: {
        type: DataTypes.INTEGER,
        defaultValue: 1,
        allowNull: false
      },
      usageCount: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        allowNull: false
      },
      expiresAt: {
        type: DataTypes.DATE,
        allowNull: true
      },
      createdById: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      usedById: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      description: {
        type: DataTypes.STRING,
        allowNull: true
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false
      }
    });

    // 添加索引
    await queryInterface.addIndex('users', ['username'], {
      unique: true
    });

    await queryInterface.addIndex('invitation_codes', ['code'], {
      unique: true
    });

    await queryInterface.addIndex('invitation_codes', ['status']);
    await queryInterface.addIndex('invitation_codes', ['createdById']);
    await queryInterface.addIndex('invitation_codes', ['usedById']);
  },

  /**
   * 回滚迁移（删除数据表）
   * @param {Object} queryInterface Sequelize查询接口
   * @param {Object} Sequelize Sequelize构造函数
   * @returns {Promise} 迁移回滚结果
   */
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('users');
    await queryInterface.dropTable('invitation_codes');
  }
}; 