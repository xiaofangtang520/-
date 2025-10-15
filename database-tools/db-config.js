/**
 * 数据库配置文件
 * 独立于后端的数据库连接配置
 */

// 从环境变量读取配置或使用默认值
const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3308,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'invitation_system',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

module.exports = {
  DB_CONFIG
}; 