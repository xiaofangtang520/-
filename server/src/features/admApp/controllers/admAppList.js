/**
 * 应用列表控制器
 * 处理应用列表相关的请求
 */

const { AppList } = require('../models');

/**
 * 获取所有应用列表
 */
exports.getAllApps = async (req, res) => {
  try {
    const apps = await AppList.findAll({
      where: { is_active: true },
      order: [['app_name', 'ASC']]
    });
    
    return res.status(200).json({
      success: true,
      data: apps
    });
  } catch (error) {
    console.error('Error fetching apps:', error);
    return res.status(500).json({
      success: false,
      message: '获取应用列表失败',
      error: error.message
    });
  }
};

/**
 * 获取推荐应用列表
 */
exports.getRecommendedApps = async (req, res) => {
  try {
    const apps = await AppList.findAll({
      where: { 
        is_active: true,
        is_recommend: true
      },
      order: [['add_count', 'DESC']]
    });
    
    return res.status(200).json({
      success: true,
      data: apps
    });
  } catch (error) {
    console.error('Error fetching recommended apps:', error);
    return res.status(500).json({
      success: false,
      message: '获取推荐应用失败',
      error: error.message
    });
  }
};

/**
 * 按分类获取应用列表
 */
exports.getAppsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    
    const apps = await AppList.findAll({
      where: { 
        is_active: true,
        app_category: category
      },
      order: [['app_name', 'ASC']]
    });
    
    return res.status(200).json({
      success: true,
      data: apps
    });
  } catch (error) {
    console.error('Error fetching apps by category:', error);
    return res.status(500).json({
      success: false,
      message: '获取分类应用失败',
      error: error.message
    });
  }
}; 