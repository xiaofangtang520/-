/**
 * 用户通知模型
 */
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const UserNotice = sequelize.define('UserNotice', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    title: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    type: {
      type: DataTypes.ENUM('system', 'account', 'partner'),
      allowNull: false,
      defaultValue: 'system',
      comment: '通知类型：系统通知、账户通知、合作伙伴通知'
    },
    priority: {
      type: DataTypes.ENUM('low', 'normal', 'high'),
      allowNull: false,
      defaultValue: 'normal',
      comment: '通知优先级：低、中、高'
    },
    is_read: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: '是否已读'
    },
    read_at: {
      type: DataTypes.DATE,
      allowNull: true,
      comment: '阅读时间'
    }
  }, {
    tableName: 'user_notices',
    timestamps: true,
    underscored: true
  });
  
  // 不在这里定义associate函数，避免循环依赖
  
  return UserNotice;
}; 