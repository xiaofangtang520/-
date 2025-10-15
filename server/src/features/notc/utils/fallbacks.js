/**
 * 通知模块备用工具函数
 * 
 * 当正常工具函数加载失败时使用这些备用实现
 */

/**
 * 默认错误处理函数
 */
const errorHandler = (err, req, res, next) => {
  try {
    console.error('默认错误处理:', err);
    res.status(500).json({ success: false, message: '服务器内部错误' });
  } catch (handlerError) {
    console.error('错误处理函数本身出错:', handlerError);
    try {
      res.status(500).json({ success: false, message: '严重错误', error: '错误处理器异常' });
    } catch (responseError) {
      console.error('无法发送错误响应:', responseError);
      next(err); // 最后的防线，传递给Express默认错误处理
    }
  }
};

/**
 * 默认过滤器
 */
const filters = {
  buildNoticeFilters: () => {
    try {
      return {};
    } catch (error) {
      console.error('构建通知过滤器失败:', error);
      return {};
    }
  },
  applyPagination: (filters) => {
    try {
      return filters;
    } catch (error) {
      console.error('应用分页失败:', error);
      return filters || {};
    }
  },
  applySorting: (filters) => {
    try {
      return filters;
    } catch (error) {
      console.error('应用排序失败:', error);
      return filters || {};
    }
  }
};

/**
 * 默认格式化工具
 */
const formatters = {
  formatSystemNotice: (notice) => {
    try {
      return notice;
    } catch (error) {
      console.error('格式化系统通知失败:', error);
      return notice || { error: true, message: '通知格式化失败' };
    }
  },
  formatSystemNoticeList: (notices) => {
    try {
      return notices;
    } catch (error) {
      console.error('格式化系统通知列表失败:', error);
      return notices || [];
    }
  },
  formatNoticeStats: () => {
    try {
      return { total: 0, hasUnread: false };
    } catch (error) {
      console.error('格式化通知统计失败:', error);
      return { total: 0, hasUnread: false, error: true };
    }
  }
};

/**
 * 默认验证器
 */
const validators = {
  validateNoticeId: (id) => {
    try {
      return true;
    } catch (error) {
      console.error('验证通知ID失败:', error);
      return false;
    }
  }
};

try {
  module.exports = {
    errorHandler,
    filters,
    formatters,
    validators
  };
} catch (exportError) {
  console.error('导出备用工具失败:', exportError);
  // 即使导出失败，也确保模块能够被加载
  module.exports = {};
} 