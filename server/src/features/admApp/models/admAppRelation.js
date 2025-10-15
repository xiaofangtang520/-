/**
 * 用户-应用关系表模型定义 (user_app_relation)
 * 存储用户与应用之间的关联关系
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../config/admAppDatabase');

const UserAppRelation = sequelize.define('UserAppRelation', {
  relation_id: {
    type: DataTypes.STRING(36),
    primaryKey: true,
    comment: '关系唯一标识'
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
  group_id: {
    type: DataTypes.STRING(36),
    allowNull: true,
    comment: '分组ID'
  },
  is_favorite: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: '是否收藏'
  },
  is_frequently_used: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: '是否常用'
  },
  last_access_time: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: '最后访问时间'
  },
  access_count: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: '访问次数'
  },
  sort_order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: '排序序号'
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: '是否激活'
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
  tableName: 'user_app_relation',
  timestamps: false,
  indexes: [
    {
      name: 'idx_user_id',
      fields: ['user_id']
    },
    {
      name: 'idx_app_id',
      fields: ['app_id']
    },
    {
      name: 'idx_group_id',
      fields: ['group_id']
    }
  ]
});

module.exports = UserAppRelation; 