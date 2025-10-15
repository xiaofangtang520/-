/**
 * 合作伙伴应用管理控制器
 */
const { v4: uuidv4 } = require('uuid');
const { catchAsync, AppError } = require('../utils/ptnMgtError');
// 导入数据库和全局模型
const db = require('../models');
const { sequelize } = require('../models');



/**
 * 获取应用列表
 */
const getApplications = catchAsync(async (req, res) => {
  console.log('\n\n【应用管理控制器】==================== 开始获取应用列表 ====================');
  
  const userId = req.user.id;
  console.log(`【应用管理控制器】用户ID: ${userId}`);
  console.log(`【应用管理控制器】请求查询参数:`, req.query);
  console.log(`【应用管理控制器】用户完整信息:`, req.user);
  
  try {
    // 查询条件
    const whereClause = { user_id: userId };
    
    // 获取应用类型参数（如果有）
    if (req.query.type) {
      const appType = req.query.type;
      console.log(`【应用管理控制器】应用类型筛选: ${appType}`);
      
      // 转换前端应用类型到数据库应用类型
      let dbAppType;
      switch(appType) {
        case 'website':
          dbAppType = 'company';
          break;
        case 'mobile':
          dbAppType = 'company';
          break;
        case 'miniprogram':
          dbAppType = 'personal';
          break;
        default:
          dbAppType = 'company';
      }
      
      whereClause.apply_type = dbAppType;
    }
    
    console.log(`【应用管理控制器】最终查询条件:`, whereClause);
    
    // 从数据库查询应用列表
    const applications = await db.PartnerAppModel.findAll({
      where: whereClause,
      order: [['created_at', 'DESC']]
    });
    
    console.log(`【应用管理控制器】查询到的应用数量: ${applications.length}`);
    
    // 转换为前端需要的格式
    const formattedApplications = applications.map(app => ({
      id: app.id.toString(),
      name: app.company_name || app.personal_name || '未命名应用',
      description: app.description || '',
      appId: app.id.toString(),
      appType: app.apply_type === 'company' ? 'website' : 'miniprogram',
      createdAt: app.created_at,
      status: app.status === 'approved' ? 'APPROVED' : 
              app.status === 'pending' ? 'PENDING' : 'REJECTED'
    }));
    
    console.log(`【应用管理控制器】返回数据:`, {
      success: true,
      data: formattedApplications
    });
    
    // 返回数据
    res.status(200).json({
      success: true,
      data: formattedApplications
    });
  } catch (error) {
    console.error('【应用管理控制器】查询应用列表失败:', error);
    res.status(500).json({
      success: false,
      message: '查询应用列表失败',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
  
  console.log('【应用管理控制器】==================== 结束获取应用列表 ====================\n\n');
});

/**
 * 创建应用
 */
const createApplication = catchAsync(async (req, res, next) => {
  console.log('\n\n【应用管理控制器】==================== 开始创建应用 ====================');
  
  const userId = req.user.id;
  console.log(`【应用管理控制器】用户ID: ${userId}`);
  
  const { name, description, appType } = req.body;
  console.log(`【应用管理控制器】应用名称: ${name}`);
  console.log(`【应用管理控制器】应用类型: ${appType}`);
  console.log(`【应用管理控制器】应用描述: ${description || '无'}`);
  
  if (!name || !appType) {
    console.log('【应用管理控制器】创建应用失败: 名称或类型为空');
    return next(new AppError('应用名称和类型不能为空', 400));
  }
  
  try {
    // 转换应用类型
    let dbAppType;
    switch(appType) {
      case 'website':
        dbAppType = 'company';
        break;
      case 'mobile':
        dbAppType = 'company';
        break;
      case 'miniprogram':
        dbAppType = 'personal';
        break;
      default:
        dbAppType = 'company';
    }
    
    // 创建新应用
    const newApplication = await db.PartnerAppModel.create({
      user_id: userId,
      apply_type: dbAppType,
      company_name: dbAppType === 'company' ? name : null,
      personal_name: dbAppType === 'personal' ? name : null,
      contact_person: req.user.username || '未知',
      contact_phone: '请更新联系电话',
      email: req.user.email || 'unknown@example.com',
      description: description || '',
      status: 'pending' // 新创建的应用默认为待审核状态
    });
    
    console.log(`【应用管理控制器】应用创建成功，ID: ${newApplication.id}`);
    
    // 转换为前端需要的格式
    const formattedApplication = {
      id: newApplication.id.toString(),
      name: newApplication.company_name || newApplication.personal_name,
      description: newApplication.description || '',
      appId: newApplication.id.toString(),
      appType: newApplication.apply_type === 'company' ? 'website' : 'miniprogram',
      createdAt: newApplication.created_at,
      status: 'PENDING'
    };
    
    console.log(`【应用管理控制器】返回数据:`, {
      success: true,
      data: formattedApplication
    });
    
    res.status(201).json({
      success: true,
      data: formattedApplication
    });
  } catch (error) {
    console.error('【应用管理控制器】创建应用失败:', error);
    return next(new AppError('创建应用失败: ' + error.message, 500));
  }
  
  console.log('【应用管理控制器】==================== 结束创建应用 ====================\n\n');
});

/**
 * 获取应用详情
 */
const getApplicationDetail = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;
  
  try {
    // 从数据库查询应用
    const application = await db.PartnerAppModel.findOne({
      where: {
        id: id,
        user_id: userId
      }
    });
    
    if (!application) {
      return next(new AppError('应用不存在或无权访问', 404));
    }
    
    // 转换为前端需要的格式
    const formattedApplication = {
      id: application.id.toString(),
      name: application.company_name || application.personal_name || '未命名应用',
      description: application.description || '',
      appId: application.id.toString(),
      appSecret: '保密信息',
      appType: application.apply_type === 'company' ? 'website' : 'miniprogram',
      contact: {
        person: application.contact_person,
        phone: application.contact_phone,
        email: application.email
      },
      createdAt: application.created_at,
      status: application.status === 'approved' ? 'APPROVED' : 
              application.status === 'pending' ? 'PENDING' : 'REJECTED'
    };
    
    res.status(200).json({
      success: true,
      data: formattedApplication
    });
  } catch (error) {
    console.error('【应用管理控制器】获取应用详情失败:', error);
    return next(new AppError('获取应用详情失败: ' + error.message, 500));
  }
});

/**
 * 更新应用
 */
const updateApplication = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;
  const updateData = req.body;
  
  try {
    // 查找应用
    const application = await db.PartnerAppModel.findOne({
      where: {
        id: id,
        user_id: userId
      }
    });
    
    if (!application) {
      return next(new AppError('应用不存在或无权访问', 404));
    }
    
    // 准备更新数据
    const dbUpdateData = {};
    
    if (updateData.name) {
      if (application.apply_type === 'company') {
        dbUpdateData.company_name = updateData.name;
      } else {
        dbUpdateData.personal_name = updateData.name;
      }
    }
    if (updateData.description !== undefined) dbUpdateData.description = updateData.description;
    
    // 更新应用
    await application.update(dbUpdateData);
    
    const updatedApplication = await db.PartnerAppModel.findByPk(id);
    
    // 转换为前端需要的格式
    const formattedApplication = {
      id: updatedApplication.id.toString(),
      name: updatedApplication.company_name || updatedApplication.personal_name || '未命名应用',
      description: updatedApplication.description || '',
      appId: updatedApplication.id.toString(),
      appType: updatedApplication.apply_type === 'company' ? 'website' : 'miniprogram',
      createdAt: updatedApplication.created_at,
      status: updatedApplication.status === 'approved' ? 'APPROVED' : 
              updatedApplication.status === 'pending' ? 'PENDING' : 'REJECTED'
    };
    
    res.status(200).json({
      success: true,
      data: formattedApplication
    });
  } catch (error) {
    console.error('【应用管理控制器】更新应用失败:', error);
    return next(new AppError('更新应用失败: ' + error.message, 500));
  }
});

/**
 * 删除应用
 */
const deleteApplication = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;
  
  try {
    // 查找应用
    const application = await db.PartnerAppModel.findOne({
      where: {
        id: id,
        user_id: userId
      }
    });
    
    if (!application) {
      return next(new AppError('应用不存在或无权访问', 404));
    }
    
    // 删除应用
    await application.destroy();
    
    res.status(200).json({
      success: true,
      message: '应用已删除'
    });
  } catch (error) {
    console.error('【应用管理控制器】删除应用失败:', error);
    return next(new AppError('删除应用失败: ' + error.message, 500));
  }
});

/**
 * 检查当前用户的合作伙伴状态
 * @param {object} req - 请求对象
 * @param {object} res - 响应对象
 * @param {function} next - 下一个中间件
 */
const checkPartnerStatus = catchAsync(async (req, res, next) => {
  console.log('\n\n【检查合作伙伴状态 - 开始】==================');
  const user = req.user;
  
  console.log('【检查合作伙伴】1. 获取用户对象:', user ? '成功' : '失败');
  console.log('【检查合作伙伴】2. 用户ID:', user?.id);
  
  if (!user) {
    console.log('【检查合作伙伴】用户未登录，返回401');
    return res.status(401).json({
      success: false,
      message: '用户未登录'
    });
  }
  
  try {
    // 从数据库获取合作伙伴信息
    const partnerInfo = await db.PartnerInfo.findOne({
      where: { user_id: user.id }
    });
    
    console.log('【检查合作伙伴】3. 查询合作伙伴信息:', partnerInfo ? '成功' : '未找到');
    
    // 从数据库获取用户资料 - 直接使用原生SQL查询user_profiles表
    const [userProfiles] = await sequelize.query(
      `SELECT nickname FROM user_profiles WHERE user_id = ?`,
      { 
        replacements: [user.id],
        type: sequelize.QueryTypes.SELECT
      }
    );
    
    console.log('【检查合作伙伴】4. 查询用户资料:', userProfiles ? '成功' : '未找到');
    
    // 使用数据库中的真实数据
    const isPartner = !!partnerInfo && partnerInfo.is_active;
    const partnerCode = partnerInfo ? partnerInfo.partner_code : '';
    
    // 从user_profiles表中获取昵称
    const nickname = userProfiles && userProfiles.nickname ? userProfiles.nickname : user.username || '用户';
    
    console.log('【检查合作伙伴】5. 合作伙伴状态:', isPartner ? '是' : '否');
    console.log('【检查合作伙伴】6. 合作伙伴编码:', partnerCode || '未设置');
    console.log('【检查合作伙伴】7. 用户昵称:', nickname);
    
    // 构造响应对象
    const responseData = {
      success: true,
      data: {
        isPartner: isPartner,
        is_partner: isPartner,
        partnerCode: partnerCode,
        partner_code: partnerCode,
        nickname: nickname
      }
    };
    
    console.log('【检查合作伙伴】8. 响应数据:', JSON.stringify(responseData, null, 2));
    console.log('【检查合作伙伴状态 - 结束】==================\n\n');
    
    return res.json(responseData);
  } catch (error) {
    console.error('合作伙伴状态检查失败:', error);
    console.error('【错误详情】:', error.stack);
    next(error);
  }
});

module.exports = {
  getApplications,
  createApplication,
  getApplicationDetail,
  updateApplication,
  deleteApplication,
  checkPartnerStatus
}; 