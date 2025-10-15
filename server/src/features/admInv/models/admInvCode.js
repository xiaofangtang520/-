/**
 * 用户邀请码模型
 */
module.exports = (sequelize, DataTypes) => {
  const UserInvitationCode = sequelize.define('UserInvitationCode', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    invitation_code: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true
    },
    invitation_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'user_invitation_codes',
    timestamps: true,
    underscored: true
  });

  return UserInvitationCode;
}; 