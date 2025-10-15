/**
 * 应用分组表模型定义 (app_group)
 * 存储系统中应用分组信息
 */

const { DataTypes } = require('sequelize');
const sequelize = require('../config/admAppDatabase');

const AppGroup = sequelize.define('AppGroup', {
  group_id: {
    type: DataTypes.STRING(36),
    primaryKey: true,
    comment: '分组唯一标识'
  },
  group_name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '分组名称'
  },
  group_desc: {
    type: DataTypes.STRING(200),
    allowNull: true,
    comment: '分组描述'
  },
  parent_id: {
    type: DataTypes.STRING(36),
    allowNull: true,
    comment: '父分组ID'
  },
  sort_order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: '排序顺序'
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
  tableName: 'app_group',
  timestamps: false,
  indexes: [
    {
      name: 'idx_parent_id',
      fields: ['parent_id']
    }
  ]
});

module.exports = AppGroup; 