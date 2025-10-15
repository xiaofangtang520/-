/**
 * 邀请记录模型
 */
module.exports = (sequelize, DataTypes) => {
  const InvitationRecord = sequelize.define('InvitationRecord', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    inviter_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    invited_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    invitation_code: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    invitation_time: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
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
    tableName: 'invitation_records',
    timestamps: true,
    underscored: true
  });

  return InvitationRecord;
}; 