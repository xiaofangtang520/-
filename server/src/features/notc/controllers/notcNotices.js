const { AppError, catchAsync, catchNoticeAsync, NoticeNotFoundError } = require('../utils');

// 创建模型变量
let SystemNotice, UserNotice, sequelize;

// 尝试从模块本地模型获取
try {
  const models = require('../models');
  if (models) {
    SystemNotice = models.SystemNotice;
    UserNotice = models.UserNotice;
    sequelize = models.sequelize;
  }
} catch (error) {
  console.error('无法加载通知模型:', error.message);
  
  // 创建模拟模型
  console.warn('创建通知模块模拟模型');
  
  // 模拟SystemNotice模型
  SystemNotice = {
    findAll: () => Promise.resolve([]),
    findByPk: () => Promise.resolve(null),
    findAndCountAll: () => Promise.resolve({ count: 0, rows: [] })
  };
  
  // 模拟UserNotice模型
  UserNotice = {
    findAll: () => Promise.resolve([]),
    findOne: () => Promise.resolve(null),
    findOrCreate: () => Promise.resolve([{ isRead: true, save: () => Promise.resolve() }, true]),
    count: () => Promise.resolve(0)
  };
  
  // 模拟sequelize
  sequelize = {
    transaction: () => ({ 
      commit: () => Promise.resolve(),
      rollback: () => Promise.resolve()
    })
  };
}

// 导入通知模块特定工具
let formatSystemNotice, formatSystemNoticeList, 
    formatNoticeStats, validateNoticeId, buildNoticeFilters, applyPagination, applySorting;

try {
  const formatters = require('../utils/notcFormatters');
  formatSystemNotice = formatters.formatSystemNotice;
  formatSystemNoticeList = formatters.formatSystemNoticeList;
  formatNoticeStats = formatters.formatNoticeStats;
} catch (error) {
  console.warn('无法加载格式化工具，使用默认实现');
  formatSystemNotice = (notice) => notice;
  formatSystemNoticeList = (notices) => notices.map(n => formatSystemNotice(n, new Set()));
  formatNoticeStats = (total, unreadCount) => ({ total, hasUnread: unreadCount > 0 });
}

try {
  validateNoticeId = require('../utils/notcValidators').validateNoticeId;
} catch (error) {
  console.warn('无法加载validateNoticeId，使用默认实现');
  validateNoticeId = (id) => !!id;
}

try {
  const filters = require('../utils/notcFilters');
  buildNoticeFilters = filters.buildNoticeFilters;
  applyPagination = filters.applyPagination;
  applySorting = filters.applySorting;
} catch (error) {
  console.warn('无法加载过滤器工具，使用默认实现');
  buildNoticeFilters = () => ({ where: { active: true } });
  applyPagination = (filters, query) => {
    const { page = 1, limit = 10 } = query || {};
    return { ...filters, limit: parseInt(limit), offset: (page - 1) * limit };
  };
  applySorting = (filters) => ({ ...filters, order: [['createdAt', 'DESC']] });
}

/**
 * 获取系统公告
 * @route GET /api/system/notices
 */
const getSystemNotices = catchNoticeAsync(async (req, res, next) => {
  const userId = req.user?.id;
  
  try {
    // 使用过滤工具构建查询条件
    let filters = buildNoticeFilters(req.query);
    // 应用分页
    filters = applyPagination(filters, req.query);
    // 应用排序
    filters = applySorting(filters, req.query);
    
    // 获取系统公告
    const noticesResult = await SystemNotice.findAndCountAll(filters);
    
    // 如果没有通知，返回空数组
    if (!noticesResult || !noticesResult.rows || noticesResult.rows.length === 0) {
      return res.status(200).json({
        success: true,
        data: {
          notices: [],
          total: 0,
          hasUnread: false
        }
      });
    }
    
    // 获取用户已读状态
    const noticeIds = noticesResult.rows.map(notice => notice.id);
    
    let readNoticeIds = new Set();
    
    if (userId) {
      const userNotices = await UserNotice.findAll({
        where: {
          userId: userId,
          noticeId: noticeIds
        }
      });
      
      // 已读通知ID的集合
      readNoticeIds = new Set(userNotices.filter(un => un.isRead).map(un => un.noticeId));
    }
    
    // 使用格式化工具转换数据
    const notices = formatSystemNoticeList(noticesResult.rows, readNoticeIds);
    
    // 使用格式化工具生成统计数据
    const stats = formatNoticeStats(
      noticesResult.count, 
      notices.filter(notice => !notice.isRead).length
    );
    
    res.status(200).json({
      success: true,
      data: {
        notices,
        total: stats.total,
        hasUnread: stats.hasUnread
      }
    });
  } catch (error) {
    console.error('【系统公告】获取系统公告时出错:', error);
    console.error('【系统公告】错误堆栈:', error.stack);
    // 出错时也返回一个标准格式，避免前端崩溃
    res.status(200).json({
      success: true,
      data: {
        notices: [],
        total: 0,
        hasUnread: false
      },
      message: '获取系统公告失败，返回空数据'
    });
  }
});

/**
 * 获取未读通知数量
 * @route GET /api/system/notices/unread/count
 */
const getUnreadNoticeCount = catchNoticeAsync(async (req, res, next) => {
  const userId = req.user?.id;
  
  // 未登录时简单返回0，不抛出401错误
  if (!userId) {
    return res.status(200).json({
      success: true,
      data: 0
    });
  }
  
  try {
    // 使用过滤工具构建活跃通知查询条件
    const filters = buildNoticeFilters({ includeInactive: 'false' });
    
    // 获取所有活跃的通知
    const activeNotices = await SystemNotice.findAll({
      where: filters.where,
      attributes: ['id']
    });
    
    // 如果没有通知，直接返回0
    if (!activeNotices || activeNotices.length === 0) {
      return res.status(200).json({
        success: true,
        data: 0
      });
    }
    
    const noticeIds = activeNotices.map(notice => notice.id);
    
    // 获取用户已读的通知
    const readNotices = await UserNotice.count({
      where: {
        userId: userId,
        noticeId: noticeIds,
        isRead: true
      }
    });
    
    // 未读数量 = 总数 - 已读数量
    const unreadCount = noticeIds.length - readNotices;
    
    res.status(200).json({
      success: true,
      data: unreadCount
    });
  } catch (error) {
    console.error('【未读通知】获取未读通知数量时出错:', error);
    console.error('【未读通知】错误堆栈:', error.stack);
    // 即使出错也返回0，避免前端显示异常
    res.status(200).json({
      success: true,
      data: 0,
      message: '获取未读通知数量失败'
    });
  }
});

/**
 * 标记单个通知为已读
 * @route POST /api/system/notices/:id/read
 */
const markNoticeAsRead = catchAsync(async (req, res, next) => {
  const noticeId = parseInt(req.params.id);
  const userId = req.user?.id;
  
  // 未登录时返回错误
  if (!userId) {
    return res.status(200).json({
      success: false,
      message: '请先登录'
    });
  }
  
  try {
    // 检查通知是否存在
    const notice = await SystemNotice.findByPk(noticeId);
    if (!notice) {
      return res.status(200).json({
        success: false,
        message: '通知不存在'
      });
    }
    
    // 查找或创建用户通知记录
    const [userNotice, created] = await UserNotice.findOrCreate({
      where: {
        userId: userId,
        noticeId: noticeId
      },
      defaults: {
        isRead: true,
        readTime: new Date()
      }
    });
    
    // 如果记录已存在但未标记为已读
    if (!created && !userNotice.isRead) {
      userNotice.isRead = true;
      userNotice.readTime = new Date();
      await userNotice.save();
    }
    
    res.status(200).json({
      success: true,
      data: {
        id: noticeId,
        isRead: true
      }
    });
  } catch (error) {
    console.error('【标记已读】标记通知为已读时出错:', error);
    console.error('【标记已读】错误堆栈:', error.stack);
    res.status(200).json({
      success: false,
      message: '标记通知为已读失败'
    });
  }
});

/**
 * 标记所有通知为已读
 * @route POST /api/system/notices/read-all
 */
const markAllNoticesAsRead = catchAsync(async (req, res, next) => {
  const userId = req.user?.id;
  
  // 未登录时返回错误
  if (!userId) {
    return res.status(200).json({
      success: false,
      message: '请先登录'
    });
  }
  
  const transaction = await sequelize.transaction();
  
  try {
    // 获取所有活跃的通知
    const activeNotices = await SystemNotice.findAll({
      where: { active: true },
      attributes: ['id'],
      transaction
    });
    
    // 如果没有通知，直接返回
    if (!activeNotices || activeNotices.length === 0) {
      await transaction.commit();
      return res.status(200).json({
        success: true,
        data: {
          count: 0
        }
      });
    }
    
    const noticeIds = activeNotices.map(notice => notice.id);
    
    // 获取用户已有的通知记录
    const existingUserNotices = await UserNotice.findAll({
      where: {
        userId: userId,
        noticeId: noticeIds
      },
      transaction
    });
    
    // 已存在记录的通知ID集合
    const existingNoticeIds = new Set(existingUserNotices.map(un => un.noticeId));
    
    // 需要更新的记录
    const toUpdate = existingUserNotices.filter(un => !un.isRead);
    
    // 需要创建的记录对应的通知ID
    const toCreateNoticeIds = noticeIds.filter(id => !existingNoticeIds.has(id));
    
    // 批量更新已存在但未读的记录
    if (toUpdate.length > 0) {
      await Promise.all(toUpdate.map(userNotice => {
        userNotice.isRead = true;
        userNotice.readTime = new Date();
        return userNotice.save({ transaction });
      }));
    }
    
    // 批量创建新记录
    if (toCreateNoticeIds.length > 0) {
      await UserNotice.bulkCreate(
        toCreateNoticeIds.map(noticeId => ({
          userId: userId,
          noticeId: noticeId,
          isRead: true,
          readTime: new Date()
        })),
        { transaction }
      );
    }
    
    await transaction.commit();
    
    // 标记为已读的通知总数
    const totalMarked = toUpdate.length + toCreateNoticeIds.length;
    
    res.status(200).json({
      success: true,
      data: {
        count: totalMarked
      }
    });
  } catch (error) {
    await transaction.rollback();
    console.error('【标记全部已读】标记所有通知为已读时出错:', error);
    console.error('【标记全部已读】错误堆栈:', error.stack);
    res.status(200).json({
      success: false,
      message: '标记所有通知为已读失败'
    });
  }
});

module.exports = {
  getSystemNotices,
  getUnreadNoticeCount,
  markNoticeAsRead,
  markAllNoticesAsRead
}; 