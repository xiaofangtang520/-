/**
 * 管理员操作日志模型
 */
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const OperationLog = sequelize.define('OperationLog', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    admin_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'admins',
        key: 'id'
      }
    },
    action: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: '执行的操作类型，如：create, update, delete'
    },
    resource_type: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: '资源类型，如：user, partner, notice等'
    },
    resource_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: '操作的资源ID'
    },
    details: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: '操作详情，包含变更前后的数据'
    },
    ip_address: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    user_agent: {
      type: DataTypes.STRING(255),
      allowNull: true
    }
  }, {
    tableName: 'operation_logs',
    timestamps: true,
    underscored: true
  });

  // 不在这里定义associate函数，避免循环依赖

  return OperationLog;
}; 