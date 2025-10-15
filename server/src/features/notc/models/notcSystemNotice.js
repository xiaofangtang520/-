const { DataTypes } = require('sequelize');

/**
 * 系统公告模型定义
 * @param {Object} sequelize Sequelize实例
 * @returns {Object} SystemNotice模型
 */
module.exports = (sequelize) => {
  const SystemNotice = sequelize.define('SystemNotice', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    title: {
      type: DataTypes.STRING(100),
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 100]
      }
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    importance: {
      type: DataTypes.ENUM('normal', 'important', 'critical'),
      defaultValue: 'normal',
      allowNull: false
    },
    active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      allowNull: false
    },
    startDate: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'start_date'
    },
    endDate: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'end_date'
    }
  }, {
    tableName: 'system_notices',
    underscored: true, // 将驼峰命名转换为下划线命名
    timestamps: true,  // 自动添加createdAt和updatedAt字段
    indexes: [
      {
        name: 'idx_system_notices_importance',
        fields: ['importance']
      },
      {
        name: 'idx_system_notices_active',
        fields: ['active']
      },
      {
        name: 'idx_system_notices_date_range',
        fields: ['start_date', 'end_date']
      }
    ]
  });

  /**
   * 设置模型关联
   * @param {Object} models 所有模型对象
   */
  SystemNotice.associate = function(models) {
    // 暂时没有与其他表的关联
  };

  return SystemNotice;
}; 