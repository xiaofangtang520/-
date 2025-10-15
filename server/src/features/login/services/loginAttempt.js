/**
 * 登录尝试追踪服务 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 跟踪用户登录尝试次数
 *    - 实现账户自动锁定功能
 *    - 防止暴力破解和账户劫持
 * 
 * 2. 核心方法:
 *    - checkLoginAttempts: 检查用户登录尝试次数和锁定状态
 *    - recordFailedAttempt: 记录失败的登录尝试并在必要时锁定账户
 *    - clearFailedAttempts: 登录成功后清除失败尝试记录
 *    - unlockAccount: 手动解锁用户账户
 * 
 * 3. 安全特性:
 *    - 基于时间窗口的尝试计数(1小时内)
 *    - IP地址和用户名双重跟踪
 *    - 可配置的最大失败尝试次数
 *    - 可配置的账户锁定时长
 *    - 在数据库查询失败时采取保守措施
 * 
 * 4. 数据存储:
 *    - 使用login_attempts表记录尝试历史
 *    - 在users表中记录锁定状态和过期时间
 */

/**
 * 登录尝试追踪服务
 * 
 * 跟踪用户登录尝试次数，实现账户锁定功能
 */

// 从服务索引导入服务
const services = require('./index'); 
const logger = require('../utils/loginLogger').forModule('SERVICE_ATTEMPT');

// 配置参数
const MAX_FAILED_ATTEMPTS = parseInt(process.env.MAX_FAILED_ATTEMPTS) || 5;
const LOCK_DURATION_MINUTES = parseInt(process.env.ACCOUNT_LOCK_DURATION_MINUTES) || 30;

/**
 * 检查用户登录尝试次数
 * 
 * @param {string} username - 用户名或邮箱
 * @param {string} ipAddress - 客户端IP地址
 * @returns {Object} 包含尝试次数和锁定状态的对象
 */
async function checkLoginAttempts(username, ipAddress) {
  try {
    // 检查数据库服务是否可用
    if (!services.databaseService || !services.databaseService.query) {
      logger.warn('数据库服务不可用，返回默认验证结果');
      return {
        attempts: 0,
        exceededLimit: false,
        userLocked: false
      };
    }
    
    // 查询用户登录尝试记录
    const result = await services.databaseService.query(
      `SELECT 
        COUNT(*) as attempt_count,
        MAX(attempt_time) as last_attempt_time
      FROM login_attempts
      WHERE username = $1 AND ip_address = $2
        AND attempt_time > NOW() - INTERVAL '1 hour'
        AND success = false`,
      [username, ipAddress]
    );
    
    const attemptCount = parseInt(result.rows[0].attempt_count) || 0;
    const lastAttemptTime = result.rows[0].last_attempt_time;
    
    // 检查用户是否被锁定
    const userResult = await services.databaseService.query(
      `SELECT status, lock_expiry FROM users WHERE username = $1 OR email = $1`,
      [username]
    );
    
    // 如果用户存在且被锁定
    if (userResult.rows.length > 0 && userResult.rows[0].status === 'locked') {
      const lockExpiry = new Date(userResult.rows[0].lock_expiry);
      const now = new Date();
      
      // 如果锁定未过期
      if (lockExpiry > now) {
        const remainingSeconds = Math.ceil((lockExpiry - now) / 1000);
        return {
          attempts: attemptCount,
          exceededLimit: true,
          userLocked: true,
          retryAfterSeconds: remainingSeconds
        };
      }
    }
    
    return {
      attempts: attemptCount,
      exceededLimit: attemptCount >= MAX_FAILED_ATTEMPTS,
      userLocked: false,
      lastAttemptTime
    };
  } catch (error) {
    logger.error('检查登录尝试失败:', error);
    // 如果查询失败，保守起见，假定用户已达到尝试上限
    return {
      attempts: MAX_FAILED_ATTEMPTS,
      exceededLimit: true,
      userLocked: false,
      error: error.message
    };
  }
}

/**
 * 记录失败的登录尝试
 * 
 * @param {string} username - 用户名或邮箱
 * @param {string} ipAddress - 客户端IP地址
 * @returns {Object} 包含锁定状态的对象
 */
async function recordFailedAttempt(username, ipAddress) {
  try {
    // 检查数据库服务是否可用
    if (!services.databaseService || !services.databaseService.query) {
      logger.warn('数据库服务不可用，无法记录登录失败');
      return {
        accountLocked: false,
        error: '数据库服务不可用'
      };
    }
    
    // 记录失败尝试
    await services.databaseService.query(
      `INSERT INTO login_attempts (username, ip_address, success, attempt_time)
      VALUES ($1, $2, false, NOW())`,
      [username, ipAddress]
    );
    
    // 检查尝试次数
    const attempts = await checkLoginAttempts(username, ipAddress);
    
    // 如果达到最大尝试次数且用户存在，则锁定账户
    if (attempts.attempts >= MAX_FAILED_ATTEMPTS) {
      const userResult = await services.databaseService.query(
        `SELECT id FROM users WHERE username = $1 OR email = $1`,
        [username]
      );
      
      if (userResult.rows.length > 0) {
        const userId = userResult.rows[0].id;
        const lockExpiryTime = new Date();
        lockExpiryTime.setMinutes(lockExpiryTime.getMinutes() + LOCK_DURATION_MINUTES);
        
        // 更新用户状态为锁定
        await services.databaseService.query(
          `UPDATE users 
          SET status = 'locked', lock_expiry = $2
          WHERE id = $1`,
          [userId, lockExpiryTime]
        );
        
        return {
          accountLocked: true,
          lockDurationMinutes: LOCK_DURATION_MINUTES
        };
      }
    }
    
    return {
      accountLocked: false,
      failedAttempts: attempts.attempts
    };
  } catch (error) {
    logger.error('记录登录失败尝试出错:', error);
    return {
      accountLocked: false,
      error: error.message
    };
  }
}

/**
 * 清除用户的失败登录尝试记录
 * 
 * @param {string} username - 用户名或邮箱
 * @param {string} ipAddress - 客户端IP地址
 */
async function clearFailedAttempts(username, ipAddress) {
  try {
    // 检查数据库服务是否可用
    if (!services.databaseService || !services.databaseService.query) {
      logger.warn('数据库服务不可用，无法清除登录尝试记录');
      return false;
    }
    
    // 删除特定IP的尝试记录
    await services.databaseService.query(
      `DELETE FROM login_attempts
      WHERE username = $1 AND ip_address = $2`,
      [username, ipAddress]
    );
    return true;
  } catch (error) {
    logger.error('清除登录尝试记录失败:', error);
    return false;
  }
}

/**
 * 解锁用户账户
 * 
 * @param {string} userId - 用户ID
 * @returns {boolean} 操作是否成功
 */
async function unlockAccount(userId) {
  try {
    // 检查数据库服务是否可用
    if (!services.databaseService || !services.databaseService.query) {
      logger.warn('数据库服务不可用，无法解锁账户');
      return false;
    }
    
    await services.databaseService.query(
      `UPDATE users 
      SET status = 'active', lock_expiry = NULL
      WHERE id = $1 AND status = 'locked'`,
      [userId]
    );
    return true;
  } catch (error) {
    logger.error('解锁账户失败:', error);
    return false;
  }
}

module.exports = {
  checkLoginAttempts,
  recordFailedAttempt,
  clearFailedAttempts,
  unlockAccount
}; 