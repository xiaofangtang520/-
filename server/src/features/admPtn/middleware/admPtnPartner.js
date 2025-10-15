/**
 * 管理员合作伙伴模块中间件
 * 
 * 提供合作伙伴管理相关的权限验证和请求预处理功能
 */

const { Partner } = require('../models');
const { AppError } = require('../utils/admPtnError');

/**
 * 验证用户是否有管理合作伙伴的权限
 * 
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - Express下一个中间件函数
 * @returns {void}
 */
const checkPartnerManagePermission = (req, res, next) => {
  try {
    const { user } = req;
    
    // 验证用户是否已登录
    if (!user) {
      return res.status(401).json({
        success: false,
        message: '未授权，请先登录'
      });
    }
    
    // 验证用户是否有管理合作伙伴的权限
    if (user.role !== 'admin' && user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        message: '没有权限执行此操作'
      });
    }
    
    next();
  } catch (error) {
    console.error('权限验证出错:', error);
    return res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

/**
 * 验证合作伙伴ID是否存在
 * 
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - Express下一个中间件函数
 * @returns {Promise<void>}
 */
const validatePartnerId = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        success: false,
        message: '无效的合作伙伴ID'
      });
    }
    
    // 检查合作伙伴是否存在
    const partner = await Partner.findById(parseInt(id));
    
    if (!partner) {
      return res.status(404).json({
        success: false,
        message: '找不到指定的合作伙伴'
      });
    }
    
    // 将合作伙伴信息添加到请求对象中
    req.partner = partner;
    next();
  } catch (error) {
    console.error('验证合作伙伴ID出错:', error);
    return res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

/**
 * 验证合作伙伴状态更新请求
 * 
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - Express下一个中间件函数
 * @returns {void}
 */
const validateStatusUpdate = (req, res, next) => {
  try {
    const { status } = req.body;
    
    if (!status) {
      return res.status(400).json({
        success: false,
        message: '状态不能为空'
      });
    }
    
    // 验证状态值是否有效
    const validStatuses = ['active', 'suspended', 'inactive', 'pending', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: '无效的状态值'
      });
    }
    
    next();
  } catch (error) {
    console.error('验证状态更新出错:', error);
    return res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
};

module.exports = {
  checkPartnerManagePermission,
  validatePartnerId,
  validateStatusUpdate
}; 