const { DataTypes } = require('sequelize');

/**
 * 用户资料模型定义
 * @param {Object} sequelize Sequelize实例
 * @returns {Object} UserProfile模型
 */
module.exports = (sequelize) => {
  const UserProfile = sequelize.define('UserProfile', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      references: {
        model: 'users',
        key: 'id'
      },
      field: 'user_id',
      comment: '关联的用户ID'
    },
    nickname: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: '',
      comment: '用户昵称'
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: '个人简介'
    },
    avatar: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: '头像URL'
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true,
      comment: '手机号码',
      validate: {
        is: /^1[3-9]\d{9}$/
      }
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: true,
      comment: '联系邮箱',
      validate: {
        isEmail: true
      }
    },
    gender: {
      type: DataTypes.ENUM('male', 'female', 'other', 'prefer_not_to_say'),
      defaultValue: 'prefer_not_to_say',
      allowNull: false,
      comment: '性别'
    },
    birthday: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      comment: '生日'
    },
    website: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: '个人网站',
      validate: {
        isUrl: true
      }
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: '地址'
    }
  }, {
    // 添加createdAt和updatedAt时间戳
    timestamps: true,
    // 表名
    tableName: 'user_profiles',
    // 将驼峰命名转换为下划线命名
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['user_id']
      }
    ]
  });

  /**
   * 设置模型关联
   * @param {Object} models 所有模型对象
   */
  UserProfile.associate = function(models) {
    // 与User模型的一对一关联
    UserProfile.belongsTo(models.User, {
      foreignKey: 'user_id',
      as: 'user'
    });
  };

  return UserProfile;
}; 