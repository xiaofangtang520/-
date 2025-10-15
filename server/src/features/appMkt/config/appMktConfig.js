module.exports = {
  port: process.env.APPMKT_PORT || 3011,
  db: {
    host: process.env.LOGIN_DB_HOST || '127.0.0.1',
    port: process.env.LOGIN_DB_PORT || 3308,
    user: process.env.LOGIN_DB_USER || 'root',
    password: process.env.LOGIN_DB_PASSWORD || 'password',
    database: process.env.LOGIN_DB_NAME || 'invitation_platform'
  }
}; 