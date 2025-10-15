const { DataTypes } = require('sequelize');

/**
 * 邀请记录模型定义
 * @param {Object} sequelize Sequelize实例
 * @returns {Object} InvitationRecord模型
 */
module.exports = (sequelize) => {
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
    invitation_time: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'invitation_records',
    timestamps: false,
    underscored: true
  });

  /**
   * 设置模型关联
   * @param {Object} models 所有模型对象
   */
  InvitationRecord.associate = (models) => {
    // 与邀请人的关联
    InvitationRecord.belongsTo(models.User, {
      foreignKey: 'inviter_id',
      as: 'inviter'
    });

    // 与被邀请人的关联
    InvitationRecord.belongsTo(models.User, {
      foreignKey: 'invited_id',
      as: 'invited'
    });
  };

  return InvitationRecord;
}; 