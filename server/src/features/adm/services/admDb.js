/**
 * 管理员模块数据库服务
 * 提供管理功能所需的数据库操作
 */

const db = require('../../inv/utils/invCoreDb');

/**
 * 执行SQL查询
 * @param {string} sql SQL查询语句
 * @param {Object} params 查询参数
 * @param {Object} options 查询选项
 * @returns {Promise<Array>} 查询结果
 */
const query = async (sql, params = {}, options = {}) => {
  try {
    const result = await db.sequelize.query(sql, {
      replacements: params,
      type: options.type || db.sequelize.QueryTypes.SELECT,
      raw: options.raw !== false
    });
    return result;
  } catch (err) {
    console.error('【管理员模块】SQL查询错误', {
      sql,
      params,
      error: err.message
    });
    throw err;
  }
};

/**
 * 获取系统设置
 * @returns {Promise<Array>} 设置列表
 */
const getSettings = async () => {
  try {
    return await query(`SELECT * FROM system_settings ORDER BY category, name`);
  } catch (error) {
    console.error('【管理员模块】获取系统设置失败:', error.message);
    throw error;
  }
};

/**
 * 更新系统设置
 * @param {string} name 设置名称
 * @param {string} value 设置值
 * @param {string} category 设置分类
 * @returns {Promise<void>}
 */
const updateSetting = async (name, value, category = 'general') => {
  try {
    const existingSetting = await query(
      `SELECT * FROM system_settings WHERE name = :name`,
      { name }
    );
    
    if (existingSetting && existingSetting.length > 0) {
      await query(
        `UPDATE system_settings SET value = :value, updated_at = NOW() WHERE name = :name`,
        { name, value },
        { type: db.sequelize.QueryTypes.UPDATE }
      );
    } else {
      await query(
        `INSERT INTO system_settings (name, value, category) VALUES (:name, :value, :category)`,
        { name, value, category },
        { type: db.sequelize.QueryTypes.INSERT }
      );
    }
  } catch (error) {
    console.error('【管理员模块】更新系统设置失败:', error.message);
    throw error;
  }
};

/**
 * 开始事务
 * @returns {Promise<Transaction>} 事务对象
 */
const beginTransaction = async () => {
  try {
    return await db.sequelize.transaction();
  } catch (error) {
    console.error('【管理员模块】开始事务失败:', error);
    throw error;
  }
};

/**
 * 获取用户列表
 * @param {Object} options 查询选项
 * @returns {Promise<Array>} 用户列表
 */
const getUsers = async (options = {}) => {
  const { limit = 100, offset = 0, sortBy = 'created_at', sortOrder = 'DESC' } = options;
  
  try {
    return await query(
      `SELECT u.id, u.username, u.email, u.role, u.created_at, u.last_login_at,
              u.is_partner, p.nickname, p.avatar
       FROM users u
       LEFT JOIN user_profiles p ON u.id = p.user_id
       ORDER BY u.${sortBy} ${sortOrder}
       LIMIT :limit OFFSET :offset`,
      { limit, offset }
    );
  } catch (error) {
    console.error('【管理员模块】获取用户列表失败:', error.message);
    throw error;
  }
};

/**
 * 获取系统统计数据
 * @returns {Promise<Object>} 统计信息
 */
const getDashboardStats = async () => {
  try {
    // 用户统计
    const userStats = await query(`
      SELECT 
        COUNT(*) as total_users,
        SUM(CASE WHEN created_at > DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) as new_users_week,
        SUM(CASE WHEN created_at > DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 ELSE 0 END) as new_users_month,
        SUM(CASE WHEN last_login_at > DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) as active_users_week
      FROM users
    `);
    
    // 合作伙伴统计
    const partnerStats = await query(`
      SELECT 
        COUNT(*) as total_partners,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_applications
      FROM partner_info
    `);
    
    // 登录统计
    const loginStats = await query(`
      SELECT 
        COUNT(*) as total_logins,
        COUNT(DISTINCT user_id) as unique_users
      FROM login_records
      WHERE login_time > DATE_SUB(NOW(), INTERVAL 7 DAY)
    `);
    
    return {
      users: userStats[0] || { total_users: 0, new_users_week: 0, new_users_month: 0, active_users_week: 0 },
      partners: partnerStats[0] || { total_partners: 0, pending_applications: 0 },
      logins: loginStats[0] || { total_logins: 0, unique_users: 0 }
    };
  } catch (error) {
    console.error('【管理员模块】获取仪表盘统计失败:', error);
    return {
      users: { total_users: 0, new_users_week: 0, new_users_month: 0, active_users_week: 0 },
      partners: { total_partners: 0, pending_applications: 0 },
      logins: { total_logins: 0, unique_users: 0 }
    };
  }
};

module.exports = {
  db,
  query,
  getSettings,
  updateSetting,
  beginTransaction,
  getUsers,
  getDashboardStats
}; 