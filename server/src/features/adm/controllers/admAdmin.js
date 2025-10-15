const { SystemNotice, User, PartnerApplication } = require('../models');
const { AppError, catchAsync } = require('../utils/admError');
const sequelize = require('sequelize');

// 安全导入仪表盘控制器
const safeRequire = (modulePath) => {
  try {
    return require(modulePath);
  } catch (error) {
    console.error(`管理员控制器导入模块 ${modulePath} 失败:`, error.message);
    return {}; // 返回空对象，避免解构赋值报错
  }
};

const dashboardController = safeRequire('./dashboard');

/**
 * 获取系统公告列表
 */
const getSystemNotices = catchAsync(async (req, res, next) => {
  try {
    const notices = await SystemNotice.findAll({
      order: [['created_at', 'DESC']]
    });
    
    return res.status(200).json({
      success: true,
      notices
    });
  } catch (error) {
    console.error('获取系统公告失败:', error);
    return next(new AppError('获取系统公告失败', 500));
  }
});

/**
 * 创建系统公告
 */
const createSystemNotice = catchAsync(async (req, res, next) => {
  const { title, content, type, status } = req.body;
  
  try {
    const notice = await SystemNotice.create({
      title,
      content,
      type: type || 'info',
      status: status || 'active',
      created_by: req.user.id
    });
    
    return res.status(201).json({
      success: true,
      notice
    });
  } catch (error) {
    console.error('创建系统公告失败:', error);
    return next(new AppError('创建系统公告失败', 500));
  }
});

/**
 * 更新系统公告
 */
const updateSystemNotice = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { title, content, type, status } = req.body;
  
  try {
    const notice = await SystemNotice.findByPk(id);
    
    if (!notice) {
      return next(new AppError('公告不存在', 404));
    }
    
    await notice.update({
      title,
      content,
      type,
      status
    });
    
    return res.status(200).json({
      success: true,
      notice
    });
  } catch (error) {
    console.error('更新系统公告失败:', error);
    return next(new AppError('更新系统公告失败', 500));
  }
});

/**
 * 删除系统公告
 */
const deleteSystemNotice = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  
  try {
    const notice = await SystemNotice.findByPk(id);
    
    if (!notice) {
      return next(new AppError('公告不存在', 404));
    }
    
    await notice.destroy();
    
    return res.status(200).json({
      success: true,
      message: '公告已删除'
    });
  } catch (error) {
    console.error('删除系统公告失败:', error);
    return next(new AppError('删除系统公告失败', 500));
  }
});

/**
 * 获取仪表盘统计数据
 */
const getDashboardStats = catchAsync(async (req, res, next) => {
  try {
    // 检查数据库模型是否正确加载
    if (!User) {
      console.error('【仪表盘统计】错误: User模型未加载');
      throw new AppError('数据模型加载失败', 500);
    }
    
    if (!PartnerApplication) {
      console.error('【仪表盘统计】错误: PartnerApplication模型未加载');
      throw new AppError('数据模型加载失败', 500);
    }
    
    let totalUsers = 0;
    let todayRegister = 0;
    let totalPartners = 0;
    let pendingApplications = 0;
    
    try {
      // 获取用户总数
      totalUsers = await User.count();
    } catch (error) {
      console.error('【仪表盘统计】获取总用户数失败:', error);
      // 继续执行，不中断整个流程
    }
    
    try {
      // 获取今日新增用户数 - 当天0点至今
      const todayDate = new Date(new Date().setHours(0, 0, 0, 0));
      
      // 检查User模型是否有created_at字段
      const userAttributes = Object.keys(User.rawAttributes || {});
      
      // 使用正确的日期字段名称(created_at或createdAt)
      const dateField = userAttributes.includes('created_at') ? 'created_at' : 
                        userAttributes.includes('createdAt') ? 'createdAt' : 'created_at';
      
      const whereCondition = {};
      whereCondition[dateField] = { [sequelize.Op.gte]: todayDate };
      
      todayRegister = await User.count({ where: whereCondition });
    } catch (error) {
      console.error('【仪表盘统计】获取今日注册数失败:', error);
      // 继续执行，不中断整个流程
    }
    
    try {
      // 获取合作伙伴数量
      // 检查User模型是否有is_partner字段
      const userAttributes = Object.keys(User.rawAttributes || {});
      
      // 使用正确的合作伙伴字段名称(is_partner或isPartner)
      const partnerField = userAttributes.includes('is_partner') ? 'is_partner' : 
                        userAttributes.includes('isPartner') ? 'isPartner' : 'is_partner';
      
      const whereCondition = {};
      whereCondition[partnerField] = true;
      
      totalPartners = await User.count({ where: whereCondition });
    } catch (error) {
      console.error('【仪表盘统计】获取合作伙伴总数失败:', error);
      // 继续执行，不中断整个流程
    }
    
    try {
      // 获取待处理的合作伙伴申请数
      // 检查PartnerApplication模型是否有status字段
      const applicationAttributes = Object.keys(PartnerApplication.rawAttributes || {});
      
      // 使用正确的状态字段名称(status或applicationStatus)
      const statusField = applicationAttributes.includes('status') ? 'status' : 
                          applicationAttributes.includes('applicationStatus') ? 'applicationStatus' : 'status';
      
      const whereCondition = {};
      whereCondition[statusField] = 'pending';
      
      pendingApplications = await PartnerApplication.count({ where: whereCondition });
    } catch (error) {
      console.error('【仪表盘统计】获取待审核申请数失败:', error);
      // 继续执行，不中断整个流程
    }
    
    // 返回前端期望的数据格式
    const responseData = {
      totalUsers,
      todayRegister,
      totalPartners, 
      pendingApplications
    };
    
    return res.status(200).json({
      success: true,
      data: responseData
    });
  } catch (error) {
    console.error('【仪表盘统计】获取仪表盘数据出错:', error);
    return next(new AppError('获取仪表盘数据失败', 500));
  }
});

module.exports = {
  getSystemNotices,
  createSystemNotice,
  updateSystemNotice,
  deleteSystemNotice,
  getDashboardStats
}; 