/**
 * 邀请模块数据库服务
 * 提供邀请功能所需的数据库操作
 */

const db = require('./db');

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
    console.error('【邀请模块】SQL查询错误', {
      sql,
      params,
      error: err.message
    });
    throw err;
  }
};

/**
 * 获取邀请记录
 * @param {number} userId 用户ID
 * @returns {Promise<Array>} 邀请记录列表
 */
const getInvitationRecords = async (userId) => {
  try {
    return await query(
      `SELECT ir.*, u.username, u.email, u.created_at as register_time,
              ri.ip_address, ri.device
       FROM invitation_records ir
       LEFT JOIN users u ON ir.invited_user_id = u.id
       LEFT JOIN user_registration_info ri ON u.id = ri.user_id
       WHERE ir.inviter_id = :userId
       ORDER BY ir.created_at DESC`,
      { userId }
    );
  } catch (error) {
    console.error('【邀请模块】获取邀请记录失败:', error.message);
    throw error;
  }
};

/**
 * 验证邀请码
 * @param {string} code 邀请码
 * @returns {Promise<Object|null>} 邀请码信息
 */
const verifyInvitationCode = async (code) => {
  try {
    const result = await query(
      `SELECT ic.*, u.username as inviter_username
       FROM user_invitation_codes ic
       JOIN users u ON ic.user_id = u.id
       WHERE ic.invitation_code = :code
       AND ic.is_active = 1
       AND (ic.max_uses IS NULL OR ic.used_count < ic.max_uses)`,
      { code }
    );
    
    return result && result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error('【邀请模块】验证邀请码失败:', error.message);
    return null;
  }
};

/**
 * 获取用户邀请码
 * @param {number} userId 用户ID
 * @returns {Promise<Object|null>} 邀请码信息
 */
const getUserInvitationCode = async (userId) => {
  try {
    const result = await query(
      `SELECT * FROM user_invitation_codes
       WHERE user_id = :userId`,
      { userId }
    );
    
    return result && result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error('【邀请模块】获取用户邀请码失败:', error.message);
    return null;
  }
};

/**
 * 获取邀请统计
 * @param {number} userId 用户ID
 * @returns {Promise<Object>} 邀请统计信息
 */
const getInvitationStats = async (userId) => {
  try {
    const invitationCode = await getUserInvitationCode(userId);
    if (!invitationCode) {
      return { totalInvites: 0, activeUsers: 0 };
    }
    
    const statsResult = await query(
      `SELECT 
         COUNT(DISTINCT ir.invited_user_id) as total_invites,
         SUM(CASE WHEN u.last_login_at > DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 1 ELSE 0 END) as active_users
       FROM invitation_records ir
       LEFT JOIN users u ON ir.invited_user_id = u.id
       WHERE ir.inviter_id = :userId`,
      { userId }
    );
    
    return statsResult && statsResult.length > 0 ? {
      totalInvites: parseInt(statsResult[0].total_invites || 0),
      activeUsers: parseInt(statsResult[0].active_users || 0)
    } : { totalInvites: 0, activeUsers: 0 };
  } catch (error) {
    console.error('【邀请模块】获取邀请统计失败:', error.message);
    return { totalInvites: 0, activeUsers: 0 };
  }
};

/**
 * 更新邀请码使用次数
 * @param {string} code 邀请码
 * @returns {Promise<boolean>} 是否成功
 */
const incrementInvitationCodeUsage = async (code) => {
  try {
    await query(
      `UPDATE user_invitation_codes 
       SET used_count = used_count + 1, 
           updated_at = NOW() 
       WHERE invitation_code = :code`,
      { code },
      { type: db.sequelize.QueryTypes.UPDATE }
    );
    return true;
  } catch (error) {
    console.error('【邀请模块】更新邀请码使用次数失败:', error);
    return false;
  }
};

/**
 * 记录邀请关系
 * @param {number} inviterId 邀请人ID
 * @param {number} invitedUserId 被邀请人ID
 * @param {string} invitationCode 使用的邀请码
 * @returns {Promise<boolean>} 是否成功
 */
const recordInvitation = async (inviterId, invitedUserId, invitationCode) => {
  try {
    await query(
      `INSERT INTO invitation_records 
       (inviter_id, invited_user_id, invitation_code, created_at) 
       VALUES (:inviterId, :invitedUserId, :invitationCode, NOW())`,
      { inviterId, invitedUserId, invitationCode },
      { type: db.sequelize.QueryTypes.INSERT }
    );
    return true;
  } catch (error) {
    console.error('【邀请模块】记录邀请关系失败:', error);
    return false;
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
    console.error('【邀请模块】开始事务失败:', error);
    throw error;
  }
};

module.exports = {
  db,
  query,
  getInvitationRecords,
  verifyInvitationCode,
  getUserInvitationCode,
  getInvitationStats,
  incrementInvitationCodeUsage,
  recordInvitation,
  beginTransaction
}; 