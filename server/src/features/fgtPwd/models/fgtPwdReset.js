/**
 * 密码重置模型
 */
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PasswordReset = sequelize.define('PasswordReset', {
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
      },
      comment: '关联的用户ID'
    },
    token: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      comment: '重置密码的唯一令牌'
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: false,
      comment: '令牌过期时间'
    },
    used: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      comment: '是否已使用'
    },
    used_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    ip_address: {
      type: DataTypes.STRING(50),
      allowNull: true,
      comment: '请求IP地址'
    }
  }, {
    tableName: 'password_resets',
    timestamps: true,
    underscored: true
  });
  
  // 不在这里定义associate函数，避免循环依赖
  
  return PasswordReset;
};
