/**
 * Partner模型定义
 */
module.exports = (sequelize, DataTypes) => {
  const Partner = sequelize.define('Partner', {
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
    partner_code: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true
    },
    partner_level: {
      type: DataTypes.ENUM('basic', 'standard', 'premium'),
      defaultValue: 'basic'
    },
    partner_since: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    partner_status: {
      type: DataTypes.ENUM('active', 'suspended', 'terminated'),
      defaultValue: 'active'
    },
    last_login_at: {
      type: DataTypes.DATE,
      allowNull: true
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
    tableName: 'partner_info',
    timestamps: true,
    underscored: true
  });

  // 关联
  Partner.associate = (models) => {
    Partner.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'user'
    });
  };

  return Partner;
}; 