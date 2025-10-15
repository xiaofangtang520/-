'use strict';

/**
 * 创建系统公告表
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    // 创建表
    try {
      await queryInterface.createTable('system_notices', {
        id: {
          type: Sequelize.INTEGER,
          primaryKey: true,
          autoIncrement: true
        },
        title: {
          type: Sequelize.STRING(100),
          allowNull: false
        },
        content: {
          type: Sequelize.TEXT,
          allowNull: false
        },
        importance: {
          type: Sequelize.ENUM('normal', 'important', 'critical'),
          defaultValue: 'normal',
          allowNull: false
        },
        active: {
          type: Sequelize.BOOLEAN,
          defaultValue: true,
          allowNull: false
        },
        start_date: {
          type: Sequelize.DATE,
          allowNull: true
        },
        end_date: {
          type: Sequelize.DATE,
          allowNull: true
        },
        created_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
        },
        updated_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
        }
      }, {
        charset: 'utf8mb4',
        collate: 'utf8mb4_unicode_ci',
        comment: '系统公告表'
      });
    } catch (err) {
      if (err.name === 'SequelizeUniqueConstraintError' || err.original?.code === 'ER_TABLE_EXISTS_ERROR') {
        console.log('系统公告表已存在，跳过创建');
      } else {
        throw err;
      }
    }

    // 检查并添加索引
    try {
      const [indexes] = await queryInterface.sequelize.query(
        'SHOW INDEX FROM system_notices'
      );
      
      const existingIndexes = indexes.map(index => index.Key_name);

      if (!existingIndexes.includes('idx_system_notices_importance')) {
        await queryInterface.addIndex('system_notices', ['importance'], {
          name: 'idx_system_notices_importance'
        });
      }
      
      if (!existingIndexes.includes('idx_system_notices_active')) {
        await queryInterface.addIndex('system_notices', ['active'], {
          name: 'idx_system_notices_active'
        });
      }
      
      if (!existingIndexes.includes('idx_system_notices_date_range')) {
        await queryInterface.addIndex('system_notices', ['start_date', 'end_date'], {
          name: 'idx_system_notices_date_range'
        });
      }
    } catch (err) {
      console.error('添加索引时出错：', err);
      throw err;
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('system_notices');
  }
}; 