/**
 * 公共应用表模型定义 (app_list)
 * 存储系统中所有可供添加的应用信息
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../config/admAppDatabase');

const AppList = sequelize.define('AppList', {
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
    comment: '是否启用'
  },
  create_time: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    comment: '创建时间'
  },
  update_time: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    comment: '更新时间'
  }
}, {
  tableName: 'app_list',
  timestamps: false,
  indexes: [
    {
      name: 'idx_app_category',
      fields: ['app_category']
    },
    {
      name: 'idx_is_recommend',
      fields: ['is_recommend']
    }
  ]
});

module.exports = AppList; 