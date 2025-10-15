/**
 * 应用管理模块 - 数据库初始化工具
 */
const path = require('path');
const sequelize = require('../config/admAppDatabase');
const { DataTypes } = require('sequelize');

/**
 * 初始化数据库表结构
 * @returns {Promise<boolean>} 初始化成功返回true，否则返回false
 */
async function initTables() {
  try {
    const queryInterface = sequelize.getQueryInterface();
    const tables = await queryInterface.showAllTables();
    
    console.log('开始检查应用管理模块数据表...');
    
    // 检查app_list表是否存在，不存在则创建
    if (!tables.includes('app_list')) {
      console.log('创建app_list表...');
      await queryInterface.createTable('app_list', {
        app_id: {
          type: DataTypes.STRING(36),
          primaryKey: true,
          comment: '应用唯一标识'
        },
        app_name: {
          type: DataTypes.STRING(50),
          allowNull: false,
          comment: '应用名称'
        },
        app_icon: {
          type: DataTypes.STRING(200),
          allowNull: true,
          comment: '应用图标路径'
        },
        app_desc: {
          type: DataTypes.STRING(500),
          allowNull: true,
          comment: '应用描述'
        },
        app_url: {
          type: DataTypes.STRING(200),
          allowNull: false,
          comment: '应用访问链接'
        },
        app_category: {
          type: DataTypes.STRING(50),
          allowNull: true,
          comment: '应用分类'
        },
        auth_level: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
          comment: '权限要求级别'
        },
        is_recommend: {
          type: DataTypes.BOOLEAN,
          defaultValue: false,
          comment: '是否推荐应用'
        },
        add_count: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
          comment: '添加次数统计'
        },
        is_active: {
          type: DataTypes.BOOLEAN,
          defaultValue: true,
          comment: '是否激活'
        },
        create_time: {
          type: DataTypes.DATE,
          defaultValue: sequelize.literal('CURRENT_TIMESTAMP'),
          comment: '创建时间'
        },
        update_time: {
          type: DataTypes.DATE,
          defaultValue: sequelize.literal('CURRENT_TIMESTAMP'),
          comment: '更新时间'
        }
      });
      console.log('app_list表创建成功');
    } else {
      console.log('app_list表已存在，跳过创建');
    }

    // 检查app_group表是否存在，不存在则创建
    if (!tables.includes('app_group')) {
      console.log('创建app_group表...');
      await queryInterface.createTable('app_group', {
        group_id: {
          type: DataTypes.STRING(36),
          primaryKey: true,
          comment: '分组ID'
        },
        user_id: {
          type: DataTypes.STRING(36),
          allowNull: false,
          comment: '用户ID'
        },
        group_name: {
          type: DataTypes.STRING(50),
          allowNull: false,
          comment: '分组名称'
        },
        group_icon: {
          type: DataTypes.STRING(200),
          allowNull: true,
          comment: '分组图标'
        },
        sort_order: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
          comment: '排序序号'
        },
        create_time: {
          type: DataTypes.DATE,
          defaultValue: sequelize.literal('CURRENT_TIMESTAMP'),
          comment: '创建时间'
        },
        update_time: {
          type: DataTypes.DATE,
          defaultValue: sequelize.literal('CURRENT_TIMESTAMP'),
          comment: '更新时间'
        }
      });
      console.log('app_group表创建成功');
    } else {
      console.log('app_group表已存在，跳过创建');
    }

    // 检查user_app_relation表是否存在，不存在则创建
    if (!tables.includes('user_app_relation')) {
      console.log('创建user_app_relation表...');
      await queryInterface.createTable('user_app_relation', {
        relation_id: {
          type: DataTypes.STRING(36),
          primaryKey: true,
          comment: '关联记录ID'
        },
        user_id: {
          type: DataTypes.STRING(36),
          allowNull: false,
          comment: '用户ID'
        },
        app_id: {
          type: DataTypes.STRING(36),
          allowNull: false,
          comment: '应用ID'
        },
        custom_name: {
          type: DataTypes.STRING(50),
          allowNull: true,
          comment: '用户自定义名称'
        },
        custom_icon: {
          type: DataTypes.STRING(200),
          allowNull: true,
          comment: '用户自定义图标'
        },
        sort_order: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
          comment: '排序序号'
        },
        group_id: {
          type: DataTypes.STRING(36),
          allowNull: true,
          comment: '应用分组ID'
        },
        use_count: {
          type: DataTypes.INTEGER,
          defaultValue: 0,
          comment: '使用次数'
        },
        last_use_time: {
          type: DataTypes.DATE,
          allowNull: true,
          comment: '最近使用时间'
        },
        add_time: {
          type: DataTypes.DATE,
          defaultValue: sequelize.literal('CURRENT_TIMESTAMP'),
          comment: '添加时间'
        }
      });

      // 创建索引
      await queryInterface.addIndex('user_app_relation', ['user_id', 'app_id'], {
        unique: true,
        name: 'uk_user_app'
      });
      console.log('user_app_relation表创建成功');
    } else {
      console.log('user_app_relation表已存在，跳过创建');
    }
    
    console.log('应用管理模块数据表检查完成');
    return true;
  } catch (error) {
    console.error('初始化表结构失败:', error);
    return false;
  }
}

module.exports = {
  initTables
}; 