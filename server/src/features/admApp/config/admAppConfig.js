/**
 * 应用管理模块配置
 */
module.exports = {
  // 服务端口
  port: 3010,
  
  // 环境配置
  environment: process.env.NODE_ENV || 'development',
  debug: process.env.DEBUG || 'admApp:*',
  
  // 数据库配置
  database: {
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
  
  // 日志配置
  log: {
    level: process.env.LOG_LEVEL || 'info',
    path: process.env.LOG_PATH || './logs/admApp'
  },
  
  // PM2配置
  pm2: {
    instances: process.env.PM2_INSTANCES || 1,
    maxMemory: process.env.PM2_MAX_MEMORY || '200M'
  }
}; 