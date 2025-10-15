/**
 * 登录模块数据库配置
 */

const config = {
  development: {
    database: process.env.LOGIN_DB_NAME || 'invitation_platform',
    username: process.env.LOGIN_DB_USER || 'root',
    password: process.env.LOGIN_DB_PASSWORD || 'password',
    host: process.env.LOGIN_DB_HOST || '127.0.0.1',
    port: parseInt(process.env.LOGIN_DB_PORT || '3308'),
    dialect: 'mysql',
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    logging: false
  },
  production: {
    database: process.env.LOGIN_DB_NAME || 'invitation_platform',
    username: process.env.LOGIN_DB_USER || 'root',
    password: process.env.LOGIN_DB_PASSWORD || 'password',
    host: process.env.LOGIN_DB_HOST || '127.0.0.1',
    port: parseInt(process.env.LOGIN_DB_PORT || '3308'),
    dialect: 'mysql',
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    logging: false
  }
};

module.exports = config[process.env.NODE_ENV || 'development']; 