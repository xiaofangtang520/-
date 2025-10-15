module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('partner_applications', {
      id: {
        type: Sequelize.STRING(36),
        primaryKey: true
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      name: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      appid: {
        type: Sequelize.STRING(32),
        unique: true,
        allowNull: false
      },
      secret: {
        type: Sequelize.STRING(64),
        allowNull: false
      },
      type: {
        type: Sequelize.ENUM('website', 'mobile', 'miniprogram'),
        allowNull: false
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      status: {
        type: Sequelize.ENUM('pending', 'approved', 'rejected'),
        defaultValue: 'pending'
      },
      domain: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      callback_url: {
        type: Sequelize.STRING(255),
        allowNull: true
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    await queryInterface.createTable('partner_application_stats', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      application_id: {
        type: Sequelize.STRING(36),
        allowNull: false,
        references: {
          model: 'partner_applications',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      date: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      calls: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      users: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      success_count: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      },
      error_count: {
        type: Sequelize.INTEGER,
        defaultValue: 0
      }
    });

    // 添加唯一索引
    await queryInterface.addIndex('partner_application_stats', ['application_id', 'date'], {
      unique: true
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('partner_application_stats');
    await queryInterface.dropTable('partner_applications');
  }
}; 