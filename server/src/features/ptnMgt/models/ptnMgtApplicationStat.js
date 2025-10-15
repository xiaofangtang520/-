module.exports = (sequelize, DataTypes) => {
  const PartnerApplicationStat = sequelize.define('PartnerApplicationStat', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    application_id: {
      type: DataTypes.STRING(36),
      allowNull: false,
      references: {
        model: 'partner_applications',
        key: 'id'
      }
    },
    date: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    calls: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    users: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    success_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    error_count: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    }
  }, {
    tableName: 'partner_application_stats',
    timestamps: false,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['application_id', 'date']
      }
    ]
  });
  
  PartnerApplicationStat.associate = function(models) {
    PartnerApplicationStat.belongsTo(models.PartnerApplication, {
      foreignKey: 'application_id',
      as: 'application'
    });
  };
  
  return PartnerApplicationStat;
}; 