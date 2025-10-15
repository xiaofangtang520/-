/**
 * 通知模块备用控制器
 * 
 * 当正常控制器加载失败时使用这些备用实现
 */

/**
 * 获取系统通知备用实现
 */
const getSystemNotices = (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      data: {
        notices: [],
        total: 0,
        hasUnread: false
      },
      message: '通知功能暂时不可用'
    });
  } catch (error) {
    console.error('获取系统通知备用实现失败:', error);
    try {
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
        error: error.message || '未知错误'
      });
    } catch (responseError) {
      console.error('发送错误响应失败:', responseError);
    }
  }
};

/**
 * 获取未读通知数量备用实现
 */
const getUnreadNoticeCount = (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      data: 0
    });
  } catch (error) {
    console.error('获取未读通知数量备用实现失败:', error);
    try {
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
        error: error.message || '未知错误'
      });
    } catch (responseError) {
      console.error('发送错误响应失败:', responseError);
    }
  }
};

/**
 * 标记通知为已读备用实现
 */
const markNoticeAsRead = (req, res) => {
  try {
    return res.status(200).json({
      success: false,
      message: '标记已读功能暂时不可用'
    });
  } catch (error) {
    console.error('标记通知为已读备用实现失败:', error);
    try {
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
        error: error.message || '未知错误'
      });
    } catch (responseError) {
      console.error('发送错误响应失败:', responseError);
    }
  }
};

/**
 * 标记所有通知为已读备用实现
 */
const markAllNoticesAsRead = (req, res) => {
  try {
    return res.status(200).json({
      success: false,
      message: '标记全部已读功能暂时不可用'
    });
  } catch (error) {
    console.error('标记所有通知为已读备用实现失败:', error);
    try {
      return res.status(500).json({
        success: false,
        message: '服务器内部错误',
        error: error.message || '未知错误'
      });
    } catch (responseError) {
      console.error('发送错误响应失败:', responseError);
    }
  }
};

try {
  module.exports = {
    getSystemNotices,
    getUnreadNoticeCount,
    markNoticeAsRead,
    markAllNoticesAsRead
  };
} catch (exportError) {
  console.error('导出备用控制器失败:', exportError);
  // 确保即使导出失败，模块也能被加载
  module.exports = {};
} 