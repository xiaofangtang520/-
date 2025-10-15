/**
 * 管理员仪表盘控制器
 */

'use strict';

// 从utils索引文件导入工具，避免直接引用可能不存在的文件
const admUtils = require('../../utils');
const { handleError, catchAsync } = admUtils;

// 数据库服务
const db = admUtils.connectDb ? admUtils : { 
  queryDb: async () => [] 
};

/**
 * 获取管理员仪表盘统计数据
 */
const getDashboardStats = catchAsync(async (req, res) => {
  try {
    // 获取必要的统计数据
    const userCount = await getUserCount();
    const partnerCount = await getPartnerCount();
    const activeUsers = await getActiveUsersCount();
    const recentActivity = await getRecentActivity();
    const systemStatus = await getSystemStatus();
    
    // 返回仪表盘数据
    res.status(200).json({
      success: true,
      data: {
        users: {
          total: userCount,
          active: activeUsers
        },
        partners: {
          total: partnerCount
        },
        activity: recentActivity,
        system: systemStatus
      }
    });
  } catch (error) {
    // 处理错误
    handleError(error, req, res);
  }
});

// 辅助函数: 获取用户总数
async function getUserCount() {
  try {
    const result = await db.queryDb('SELECT COUNT(*) as count FROM users');
    return result[0]?.count || 0;
  } catch (error) {
    console.error('获取用户总数失败:', error);
    return 0;
  }
}

// 辅助函数: 获取活跃用户数
async function getActiveUsersCount() {
  try {
    const result = await db.queryDb(
      'SELECT COUNT(*) as count FROM users WHERE last_login > DATE_SUB(NOW(), INTERVAL 7 DAY)'
    );
    return result[0]?.count || 0;
  } catch (error) {
    console.error('获取活跃用户数失败:', error);
    return 0;
  }
}

// 辅助函数: 获取合作伙伴总数
async function getPartnerCount() {
  try {
    const result = await db.queryDb('SELECT COUNT(*) as count FROM partners');
    return result[0]?.count || 0;
  } catch (error) {
    console.error('获取合作伙伴总数失败:', error);
    return 0;
  }
}

// 辅助函数: 获取最近活动
async function getRecentActivity() {
  try {
    const result = await db.queryDb(
      'SELECT action, created_at, user_id FROM activity_logs ORDER BY created_at DESC LIMIT 10'
    );
    return result || [];
  } catch (error) {
    console.error('获取最近活动失败:', error);
    return [];
  }
}

// 辅助函数: 获取系统状态
async function getSystemStatus() {
  // 模拟系统状态数据
  return {
    cpu: Math.floor(Math.random() * 30) + 10, // 10-40% 之间
    memory: Math.floor(Math.random() * 40) + 20, // 20-60% 之间
    disk: Math.floor(Math.random() * 30) + 50, // 50-80% 之间
    status: 'healthy'
  };
}

/**
 * 获取用户统计数据
 */
const getUserStats = catchAsync(async (req, res, next) => {
  try {
    // 获取今日新增用户数
    const [todayUsersResult] = await db.query(
      'SELECT COUNT(*) as total FROM users WHERE created_at >= CURDATE()'
    );
    const todayNewUsers = todayUsersResult[0].total;
    
    // 获取最近7天的新增用户数
    const [weekUsersResult] = await db.query(
      'SELECT COUNT(*) as total FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)'
    );
    const pastWeekNewUsers = weekUsersResult[0].total;
    
    // 获取最近一个月的新增用户数
    const [monthUsersResult] = await db.query(
      'SELECT COUNT(*) as total FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)'
    );
    const pastMonthNewUsers = monthUsersResult[0].total;
    
    // 获取最近的活跃用户数（有登录记录的）
    const [activeUsersResult] = await db.query(
      'SELECT COUNT(DISTINCT user_id) as total FROM login_records WHERE login_time >= DATE_SUB(NOW(), INTERVAL 7 DAY)'
    );
    const activeUsers = activeUsersResult[0].total;
    
    return res.status(200).json({
      success: true,
      data: {
        todayNewUsers,
        pastWeekNewUsers,
        pastMonthNewUsers,
        activeUsers
      }
    });
  } catch (error) {
    console.error('获取用户统计数据出错:', error);
    return next(new AppError('获取用户统计数据失败', 500));
  }
});

/**
 * 获取最近活动
 */
const getRecentActivities = catchAsync(async (req, res, next) => {
  try {
    // 获取最近的登录记录
    const [recentLogins] = await db.query(
      `SELECT lr.*, u.username, u.email 
       FROM login_records lr
       LEFT JOIN users u ON lr.user_id = u.id
       ORDER BY lr.login_time DESC
       LIMIT 10`
    );
    
    // 获取最近的合作伙伴申请
    const [recentApplications] = await db.query(
      `SELECT pa.*, u.username, u.email 
       FROM partner_applications pa
       LEFT JOIN users u ON pa.user_id = u.id
       ORDER BY pa.created_at DESC
       LIMIT 5`
    );
    
    // 获取最近的邀请记录
    const [recentInvitations] = await db.query(
      `SELECT ir.*, 
        u1.username as inviter_name, u1.email as inviter_email,
        u2.username as invited_name, u2.email as invited_email
       FROM invitation_records ir
       LEFT JOIN users u1 ON ir.inviter_id = u1.id
       LEFT JOIN users u2 ON ir.invited_id = u2.id
       ORDER BY ir.created_at DESC
       LIMIT 5`
    );
    
    return res.status(200).json({
      success: true,
      data: {
        recentLogins,
        recentApplications,
        recentInvitations
      }
    });
  } catch (error) {
    console.error('获取最近活动出错:', error);
    return next(new AppError('获取最近活动失败', 500));
  }
});

module.exports = {
  getDashboardStats,
  getUserStats,
  getRecentActivities
}; 