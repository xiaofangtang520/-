/**
 * 合作伙伴应用模型 - 功能模块特定
 * 匹配partner_applications表结构
 */
const { DataTypes } = require('sequelize');

/**
 * 定义合作伙伴应用模型
 * @param {object} sequelize - Sequelize实例
 * @param {object} DataTypes - Sequelize数据类型
 * @returns {object} Sequelize模型
 */
const defineModel = (sequelize, DataTypes) => {
  const PartnerAppModel = sequelize.define('PartnerAppModel', {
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

  PartnerAppModel.associate = function(models) {
    // 与用户表关联
    PartnerAppModel.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'user'
    });
    
    // 与合作伙伴信息表关联
    if (models.PartnerInfo) {
      PartnerAppModel.belongsTo(models.PartnerInfo, {
        foreignKey: 'user_id',
        targetKey: 'user_id',
        as: 'partnerInfo'
      });
    }
    
    // 关联API日志表（如果存在）
    if (models.PartnerApiLog) {
      PartnerAppModel.hasMany(models.PartnerApiLog, {
        foreignKey: 'app_id',
        as: 'apiLogs'
      });
    }
    
    // 关联应用统计表（如果存在）
    if (models.PartnerApplicationStat) {
      PartnerAppModel.hasMany(models.PartnerApplicationStat, {
        foreignKey: 'app_id',
        as: 'statistics'
      });
    }
    
    // 关联应用权限表（如果存在）
    if (models.PartnerAppPermission) {
      PartnerAppModel.hasMany(models.PartnerAppPermission, {
        foreignKey: 'app_id',
        as: 'permissions'
      });
    }
    
    // 关联IP白名单表（如果存在）
    if (models.PartnerAppIpWhitelist) {
      PartnerAppModel.hasMany(models.PartnerAppIpWhitelist, {
        foreignKey: 'app_id',
        as: 'ipWhitelist'
      });
    }
  };

  return PartnerAppModel;
};

module.exports = defineModel; 