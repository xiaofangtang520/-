const { DataTypes } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  const PartnerApplication = sequelize.define('PartnerApplication', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id'
      }
    },
    apply_type: {
      type: DataTypes.ENUM('company', 'personal'),
      allowNull: false
    },
    company_name: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    personal_name: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    contact_person: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    contact_phone: {
      type: DataTypes.STRING(15),
      allowNull: false
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    wechat: {
      type: DataTypes.STRING(30),
      allowNull: true
    },
    qq: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      defaultValue: 'pending'
    },
    admin_comment: {
      type: DataTypes.TEXT,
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
    tableName: 'partner_applications',
    timestamps: false,
    underscored: true
  });
  
  PartnerApplication.associate = function(models) {
    PartnerApplication.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'user'
    });
    
    // 注释掉缺失的PartnerApplicationStat关联
    // PartnerApplicationStat模型未定义，导致服务器启动失败
    /* 
    PartnerApplication.hasMany(models.PartnerApplicationStat, {
      foreignKey: 'application_id',
      as: 'statistics'
    });
    */
  };
  
  return PartnerApplication;
}; 