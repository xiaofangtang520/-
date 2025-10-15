/**
 * 邀请码模型
 */
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const InvitationCode = sequelize.define('InvitationCode', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    code: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    claimed_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    status: {
      type: DataTypes.ENUM('active', 'claimed', 'expired'),
      allowNull: false,
      defaultValue: 'active'
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    claimed_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    tableName: 'invitation_codes',
    timestamps: true,
    underscored: true
  });
  
  // 不在这里定义associate函数，避免循环依赖
  
  return InvitationCode;
}; 