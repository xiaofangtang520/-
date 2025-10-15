'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('invitation_codes', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true
      },
      code: {
        type: Sequelize.STRING(16),
        allowNull: false,
        unique: true
      },
      status: {
        type: Sequelize.ENUM('active', 'used', 'expired'),
        defaultValue: 'active',
        allowNull: false
      },
      usageLimit: {
        type: Sequelize.INTEGER,
        defaultValue: 1,
        allowNull: false
      },
      usageCount: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        allowNull: false
      },
      expiresAt: {
        type: Sequelize.DATE,
        allowNull: true
      },
      inviterId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        }
      },
      createdById: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        }
      },
      usedById: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id'
        }
      },
      description: {
        type: Sequelize.STRING,
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });

    // 添加索引
    await queryInterface.addIndex('invitation_codes', ['code'], {
      unique: true,
      name: 'invitation_codes_code_unique'
    });

    await queryInterface.addIndex('invitation_codes', ['inviterId'], {
      name: 'invitation_codes_inviterId'
    });

    await queryInterface.addIndex('invitation_codes', ['createdById'], {
      name: 'invitation_codes_createdById'
    });

    await queryInterface.addIndex('invitation_codes', ['usedById'], {
      name: 'invitation_codes_usedById'
    });

    await queryInterface.addIndex('invitation_codes', ['status'], {
      name: 'invitation_codes_status'
    });
  },

  down: async (queryInterface, Sequelize) => {
    // 先删除索引，再删除表
    await queryInterface.removeIndex('invitation_codes', 'invitation_codes_code_unique');
    await queryInterface.removeIndex('invitation_codes', 'invitation_codes_inviterId');
    await queryInterface.removeIndex('invitation_codes', 'invitation_codes_createdById');
    await queryInterface.removeIndex('invitation_codes', 'invitation_codes_usedById');
    await queryInterface.removeIndex('invitation_codes', 'invitation_codes_status');
    
    // 删除表
    await queryInterface.dropTable('invitation_codes');
  }
}; 