/**
 * 应用管理系统数据库表创建迁移文件
 */

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // 创建公共应用表
    await queryInterface.createTable('app_list', {
      app_id: {
        type: Sequelize.STRING(36),
        primaryKey: true,
        comment: '应用唯一标识'
      },
      app_name: {
        type: Sequelize.STRING(50),
        allowNull: false,
        comment: '应用名称'
      },
      app_icon: {
        type: Sequelize.STRING(200),
        allowNull: true,
        comment: '应用图标路径'
      },
      app_desc: {
        type: Sequelize.STRING(500),
        allowNull: true,
        comment: '应用描述'
      },
      app_url: {
        type: Sequelize.STRING(200),
        allowNull: false,
        comment: '应用访问链接'
      },
      app_category: {
        type: Sequelize.STRING(50),
        allowNull: true,
        comment: '应用分类'
      },
      auth_level: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        comment: '权限要求级别'
      },
      is_recommend: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        comment: '是否推荐应用'
      },
      add_count: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        comment: '添加次数统计'
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
        comment: '是否启用'
      },
      create_time: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        comment: '创建时间'
      },
      update_time: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        comment: '更新时间'
      }
    });

    // 创建应用分组表
    await queryInterface.createTable('app_group', {
      group_id: {
        type: Sequelize.STRING(36),
        primaryKey: true,
        comment: '分组ID'
      },
      user_id: {
        type: Sequelize.STRING(36),
        allowNull: false,
        comment: '用户ID'
      },
      group_name: {
        type: Sequelize.STRING(50),
        allowNull: false,
        comment: '分组名称'
      },
      group_icon: {
        type: Sequelize.STRING(200),
        allowNull: true,
        comment: '分组图标'
      },
      sort_order: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        comment: '排序序号'
      },
      create_time: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        comment: '创建时间'
      },
      update_time: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        comment: '更新时间'
      }
    });

    // 创建用户应用关联表
    await queryInterface.createTable('user_app_relation', {
      relation_id: {
        type: Sequelize.STRING(36),
        primaryKey: true,
        comment: '关联记录ID'
      },
      user_id: {
        type: Sequelize.STRING(36),
        allowNull: false,
        comment: '用户ID'
      },
      app_id: {
        type: Sequelize.STRING(36),
        allowNull: false,
        comment: '应用ID',
        references: {
          model: 'app_list',
          key: 'app_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      custom_name: {
        type: Sequelize.STRING(50),
        allowNull: true,
        comment: '用户自定义名称'
      },
      custom_icon: {
        type: Sequelize.STRING(200),
        allowNull: true,
        comment: '用户自定义图标'
      },
      sort_order: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        comment: '排序序号'
      },
      group_id: {
        type: Sequelize.STRING(36),
        allowNull: true,
        comment: '应用分组ID',
        references: {
          model: 'app_group',
          key: 'group_id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      use_count: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
        comment: '使用次数'
      },
      last_use_time: {
        type: Sequelize.DATE,
        allowNull: true,
        comment: '最近使用时间'
      },
      add_time: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        comment: '添加时间'
      }
    });

    // 创建索引
    await queryInterface.addIndex('app_list', ['app_category'], {
      name: 'idx_app_category'
    });
    await queryInterface.addIndex('app_list', ['is_recommend'], {
      name: 'idx_is_recommend'
    });
    await queryInterface.addIndex('app_group', ['user_id'], {
      name: 'idx_group_user_id'
    });
    await queryInterface.addIndex('user_app_relation', ['user_id'], {
      name: 'idx_relation_user_id'
    });
    await queryInterface.addIndex('user_app_relation', ['app_id'], {
      name: 'idx_relation_app_id'
    });
    await queryInterface.addIndex('user_app_relation', ['group_id'], {
      name: 'idx_relation_group_id'
    });
    await queryInterface.addIndex('user_app_relation', ['user_id', 'app_id'], {
      name: 'uk_user_app',
      unique: true
    });
  },

  down: async (queryInterface, Sequelize) => {
    // 删除表（注意删除顺序，先删除有外键约束的表）
    await queryInterface.dropTable('user_app_relation');
    await queryInterface.dropTable('app_group');
    await queryInterface.dropTable('app_list');
  }
}; 