const config = require('../config/appMktConfig');
const { DataTypes, Sequelize } = require('sequelize');
const sequelize = new Sequelize(config.db.database, config.db.user, config.db.password, {
  host: config.db.host,
  port: config.db.port,
  dialect: 'mysql',
  logging: false,
});

const AppMarket = sequelize.define('app_market', {
  id: {
    type: DataTypes.BIGINT,
    primaryKey: true,
    autoIncrement: true,
  },
  app_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  app_icon: {
    type: DataTypes.STRING(255),
  },
  app_desc: {
    type: DataTypes.STRING(255),
  },
  app_category: {
    type: DataTypes.STRING(50),
  },
  app_tags: {
    type: DataTypes.STRING(100),
  },
  app_status: {
    type: DataTypes.TINYINT,
    defaultValue: 1,
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'app_market',
  timestamps: false,
});

module.exports = AppMarket; 