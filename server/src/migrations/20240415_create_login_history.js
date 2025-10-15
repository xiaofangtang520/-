'use strict';

/**
 * 创建登录历史表的迁移文件
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    // 创建表
    try {
      await queryInterface.createTable('login_history', {
        id: {
          type: Sequelize.INTEGER,
          primaryKey: true,
          autoIncrement: true
        },
        user_id: {
          type: Sequelize.INTEGER,
          allowNull: false,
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
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
        },
        ip_address: {
          type: Sequelize.STRING(45),
          allowNull: true
        },
        user_agent: {
          type: Sequelize.STRING(255),
          allowNull: true
        },
        created_at: {
          type: Sequelize.DATE,
          allowNull: false,
          defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
        }
      }, {
        charset: 'utf8mb4',
        collate: 'utf8mb4_unicode_ci',
        comment: '用户登录历史表'
      });
    } catch (err) {
      if (err.name === 'SequelizeUniqueConstraintError' || err.original?.code === 'ER_TABLE_EXISTS_ERROR') {
        console.log('登录历史表已存在，跳过创建');
      } else {
        throw err;
      }
    }

    // 检查并添加索引
    try {
      const [indexes] = await queryInterface.sequelize.query(
        'SHOW INDEX FROM login_history'
      );
      
      const existingIndexes = indexes.map(index => index.Key_name);

      if (!existingIndexes.includes('idx_login_history_user_id')) {
        await queryInterface.addIndex('login_history', ['user_id'], {
          name: 'idx_login_history_user_id'
        });
      }
      
      if (!existingIndexes.includes('idx_login_history_login_time')) {
        await queryInterface.addIndex('login_history', ['login_time'], {
          name: 'idx_login_history_login_time'
        });
      }
      
      if (!existingIndexes.includes('idx_login_history_user_time')) {
        await queryInterface.addIndex('login_history', ['user_id', 'login_time'], {
          name: 'idx_login_history_user_time'
        });
      }
    } catch (err) {
      console.error('添加索引时出错：', err);
      throw err;
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('login_history');
  }
}; 