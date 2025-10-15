/**
 * 注册模块数据库服务
 * 提供注册功能所需的数据库操作
 */

const { Sequelize } = require('sequelize');
const sequelize = new Sequelize('reg_db', 'reg_user', 'reg_password', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false
});

/**
 * 执行SQL查询
 * @param {string} sql SQL查询语句
 * @param {Object} params 查询参数
 * @param {Object} options 查询选项n
 * @returns {Promise<Array>} 查询结果
 */
const query = async (sql, params = {}, options = {}) => {
  try {
    const result = await sequelize.query(sql, {
      replacements: params,
      type: options.type || sequelize.QueryTypes.SELECT,
      raw: options.raw !== false
    });
    return result;
  } catch (err) {
    console.error('【注册模块】SQL查询错误', {
      sql,
      params,
      error: err.message
    });
    throw err;
  }
};

/**
 * 插入注册信息记录
 * @param {number} userId 用户ID
 * @param {string} ipAddress IP地址
 * @param {string} userAgent 用户代理信息
 * @param {string} device 设备信息
 * @returns {Promise<void>}
 */
const insertRegistrationInfo = async (userId, ipAddress, userAgent, device) => {
  try {
    await query(
      `INSERT INTO user_registration_info (user_id, register_time, ip_address, user_agent, device)
       VALUES (:userId, :registerTime, :ipAddress, :userAgent, :device)`,
      {
        userId,
        registerTime: new Date(),
        ipAddress,
        userAgent,
        device
      },
      { type: sequelize.QueryTypes.INSERT }
    );
  } catch (error) {
    console.error('【注册模块】插入注册信息失败:', error.message);
    // 不阻止注册流程继续
  }
};

/**
 * 验证邮箱验证码
 * @param {string} userId 用户ID
 * @param {string} code 验证码
 * @returns {Promise<boolean>} 验证结果
 */
const validateVerificationCode = async (userId, code) => {
  try {
    const verificationRecord = await query(
      `SELECT * FROM email_verification WHERE user_id = :userId AND expires_at > NOW() ORDER BY created_at DESC LIMIT 1`,
      { userId }
    );
    
    if (!verificationRecord || verificationRecord.length === 0) {
      return false;
    }
    
    const record = verificationRecord[0];
    return record.verification_code === code;
  } catch (error) {
    console.error('【注册模块】验证邮箱验证码失败:', error.message);
    return false;
  }
};

/**
 * 开始事务
 * @returns {Promise<Transaction>} 事务对象
 */
const beginTransaction = async () => {
  try {
    return await sequelize.transaction();
  } catch (error) {
    console.error('【注册模块】开始事务失败:', error);
    throw error;
  }
};

/**
 * 检查用户名是否存在
 * @param {string} username 用户名
 * @returns {Promise<boolean>} 是否存在
 */
const isUsernameExists = async (username) => {
  try {
    const result = await query(
      'SELECT COUNT(*) as count FROM users WHERE username = :username',
      { username }
    );
    return result[0].count > 0;
  } catch (error) {
    console.error('【注册模块】检查用户名失败:', error);
    throw error;
  }
};

/**
 * 检查邮箱是否存在
 * @param {string} email 邮箱
 * @returns {Promise<boolean>} 是否存在
 */
const isEmailExists = async (email) => {
  try {
    const result = await query(
      'SELECT COUNT(*) as count FROM users WHERE email = :email',
      { email }
    );
    return result[0].count > 0;
  } catch (error) {
    console.error('【注册模块】检查邮箱失败:', error);
    throw error;
  }
};

module.exports = {
  sequelize,
  query,
  insertRegistrationInfo,
  validateVerificationCode,
  beginTransaction,
  isUsernameExists,
  isEmailExists
}; 