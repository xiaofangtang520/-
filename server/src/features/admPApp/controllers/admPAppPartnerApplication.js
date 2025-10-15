const { User, PartnerApplication, PartnerInfo, sequelize } = require('../models');
const { AppError, catchAsync } = require('../utils/admPAppError');
const Partner = require('../models/partner');

/**
 * 生成唯一的合作伙伴编码
 */
const generatePartnerCode = async () => {
  const prefix = 'P';
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  const partnerCode = prefix + timestamp + random;
  
  // 确保唯一性
  const exists = await PartnerInfo.findOne({ where: { partner_code: partnerCode } });
  if (exists) {
    return generatePartnerCode(); // 递归重试
  }
  return partnerCode;
};

/**
 * 获取所有合作伙伴申请列表
 */
const getPartnerApplications = catchAsync(async (req, res, next) => {
  const { status, page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;
  
  console.log('【后端】接收到合作伙伴申请列表请求:');
  console.log('【后端】查询参数:', { status, page, limit });
  console.log('【后端】计算偏移量:', offset);
  
  try {
    const whereClause = {};
    if (status && ['pending', 'approved', 'rejected'].includes(status)) {
      whereClause.status = status;
    }
    
    console.log('【后端】构建查询条件:', JSON.stringify(whereClause));
    
    const { count, rows } = await PartnerApplication.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: offset,
      order: [['created_at', 'DESC']],
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'username', 'email']
      }]
    });
    
    console.log(`【后端】查询结果: 总数=${count}, 记录数=${rows.length}`);
    
    if (count === 0) {
      console.log('【后端】没有找到符合条件的申请记录');
    }
    
    return res.status(200).json({
      success: true,
      total: count,
      page: parseInt(page),
      pageSize: parseInt(limit),
      applications: rows
    });
  } catch (error) {
    console.error('获取合作伙伴申请列表出错:', error);
    console.error('【后端】错误详情:', error.message);
    console.error('【后端】错误堆栈:', error.stack);
    return next(new AppError('获取申请列表失败', 500));
  }
});

/**
 * 获取单个申请详情
 */
const getPartnerApplication = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  
  try {
    const application = await PartnerApplication.findByPk(id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'username', 'email']
      }]
    });
    
    if (!application) {
      return next(new AppError('找不到指定的申请', 404));
    }
    
    return res.status(200).json({
      success: true,
      application
    });
  } catch (error) {
    console.error('获取申请详情出错:', error);
    return next(new AppError('获取申请详情失败', 500));
  }
});

/**
 * 审核合作伙伴申请
 */
const reviewPartnerApplication = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const { status, comment } = req.body;
  
  if (!['approved', 'rejected'].includes(status)) {
    return next(new AppError('状态值无效', 400));
  }
  
  const transaction = await sequelize.transaction();
  
  try {
    const application = await PartnerApplication.findByPk(id, { transaction });
    
    if (!application) {
      await transaction.rollback();
      return next(new AppError('找不到指定的申请', 404));
    }
    
    if (application.status !== 'pending') {
      await transaction.rollback();
      return next(new AppError('该申请已被处理', 400));
    }
    
    // 更新申请状态
    await application.update({
      status,
      admin_comment: comment || null
    }, { transaction });
    
    // 如果批准，更新用户为合作伙伴并创建合作伙伴信息
    if (status === 'approved') {
      await User.update(
        { is_partner: true },
        { 
          where: { id: application.user_id },
          transaction 
        }
      );
      
      // 生成合作伙伴编码
      const partnerCode = await generatePartnerCode();
      
      await PartnerInfo.create({
        user_id: application.user_id,
        partner_code: partnerCode,
        partner_level: 'basic',
        last_login_at: null
      }, { transaction });
    }
    
    await transaction.commit();
    
    return res.status(200).json({
      success: true,
      message: status === 'approved' ? '申请已批准' : '申请已拒绝',
      applicationId: id,
      status: status
    });
  } catch (error) {
    await transaction.rollback();
    console.error('审核合作伙伴申请出错:', error);
    return next(new AppError(`审核失败: ${error.message}`, 500));
  }
});

module.exports = {
  getPartnerApplications,
  getPartnerApplication,
  reviewPartnerApplication
}; 