/**
 * 应用CRUD控制器
 * 处理应用的创建、读取、更新和删除操作
 */

const { AppList } = require('../models');
const { v4: uuidv4 } = require('uuid');

/**
 * 获取单个应用详情
 */
exports.getAppById = async (req, res) => {
  try {
    const { appId } = req.params;
    
    const app = await AppList.findByPk(appId);
    
    if (!app) {
      return res.status(404).json({
        success: false,
        message: '应用不存在'
      });
    }
    
    return res.status(200).json({
      success: true,
      data: app
    });
  } catch (error) {
    console.error('Error fetching app details:', error);
    return res.status(500).json({
      success: false,
      message: '获取应用详情失败',
      error: error.message
    });
  }
};

/**
 * 创建新应用
 */
exports.createApp = async (req, res) => {
  try {
    const {
      app_name,
      app_icon,
      app_desc,
      app_url,
      app_category,
      auth_level,
      is_recommend
    } = req.body;
    
    // 验证必填字段
    if (!app_name || !app_url) {
      return res.status(400).json({
        success: false,
        message: '应用名称和URL为必填项'
      });
    }
    
    const newApp = await AppList.create({
      app_id: uuidv4(),
      app_name,
      app_icon,
      app_desc,
      app_url,
      app_category,
      auth_level: auth_level || 0,
      is_recommend: is_recommend || false,
      add_count: 0,
      is_active: true
    });
    
    return res.status(201).json({
      success: true,
      message: '应用创建成功',
      data: newApp
    });
  } catch (error) {
    console.error('Error creating app:', error);
    return res.status(500).json({
      success: false,
      message: '创建应用失败',
      error: error.message
    });
  }
};

/**
 * 更新应用信息
 */
exports.updateApp = async (req, res) => {
  try {
    const { appId } = req.params;
    const {
      app_name,
      app_icon,
      app_desc,
      app_url,
      app_category,
      auth_level,
      is_recommend,
      is_active
    } = req.body;
    
    const app = await AppList.findByPk(appId);
    
    if (!app) {
      return res.status(404).json({
        success: false,
        message: '应用不存在'
      });
    }
    
    await app.update({
      app_name: app_name || app.app_name,
      app_icon: app_icon || app.app_icon,
      app_desc: app_desc || app.app_desc,
      app_url: app_url || app.app_url,
      app_category: app_category || app.app_category,
      auth_level: auth_level !== undefined ? auth_level : app.auth_level,
      is_recommend: is_recommend !== undefined ? is_recommend : app.is_recommend,
      is_active: is_active !== undefined ? is_active : app.is_active,
      update_time: new Date()
    });
    
    return res.status(200).json({
      success: true,
      message: '应用更新成功',
      data: app
    });
  } catch (error) {
    console.error('Error updating app:', error);
    return res.status(500).json({
      success: false,
      message: '更新应用失败',
      error: error.message
    });
  }
};

/**
 * 删除应用
 */
exports.deleteApp = async (req, res) => {
  try {
    const { appId } = req.params;
    
    const app = await AppList.findByPk(appId);
    
    if (!app) {
      return res.status(404).json({
        success: false,
        message: '应用不存在'
      });
    }
    
    // 软删除，将状态设置为不活跃
    await app.update({
      is_active: false,
      update_time: new Date()
    });
    
    return res.status(200).json({
      success: true,
      message: '应用删除成功'
    });
  } catch (error) {
    console.error('Error deleting app:', error);
    return res.status(500).json({
      success: false,
      message: '删除应用失败',
      error: error.message
    });
  }
}; 