const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PartnerInfo = sequelize.define('PartnerInfo', {
    user_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    partner_code: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true
    },
    partner_level: {
      type: DataTypes.ENUM('basic', 'premium', 'vip'),
      defaultValue: 'basic'
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    approved_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    last_login_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  }, {
    tableName: 'partner_info',
    timestamps: false,
    underscored: true
  });

  PartnerInfo.associate = (models) => {
    PartnerInfo.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'user'
    });
  };

  return PartnerInfo;
}; 