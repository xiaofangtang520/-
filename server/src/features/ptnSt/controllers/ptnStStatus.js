/**
 * 合作伙伴状态控制器
 * 处理合作伙伴状态查询请求
 */


const { PartnerApplication, PartnerInfo } = require('../models');
// 移除对不存在的模块的引用
// const cache = require('../utils/cache');

// 简单的内存缓存实现
const memoryCache = {
  _cache: new Map(),
  _expiryTimes: new Map(),
  
  get(key) {
    // 检查缓存是否存在且未过期
    if (this._cache.has(key)) {
      const expiryTime = this._expiryTimes.get(key);
      if (!expiryTime || expiryTime > Date.now()) {
        return this._cache.get(key);
      } else {
        // 如果已过期，则清除缓存
        this._cache.delete(key);
        this._expiryTimes.delete(key);
      }
    }
    return null;
  },
  
  set(key, value, ttlSeconds) {
    this._cache.set(key, value);
    if (ttlSeconds) {
      this._expiryTimes.set(key, Date.now() + (ttlSeconds * 1000));
    }
  },
  
  del(key) {
    this._cache.delete(key);
    this._expiryTimes.delete(key);
  },
  
  clear() {
    this._cache.clear();
    this._expiryTimes.clear();
  }
};

/**
 * 验证请求参数的辅助函数
 */
const validateRequest = (req) => {
  // 验证必要参数是否存在
  if (!req.query.applicationId) {
    // 移除日志记录
    throw new Error('缺少applicationId参数');
  }
  
  return {
    applicationId: req.query.applicationId
  };
};

/**
 * 获取合作伙伴应用状态
 */
const getStatus = async (req, res) => {
  try {
    // 验证请求参数
    const { applicationId } = validateRequest(req);
    
    // 缓存键 - 根据合作伙伴ID和应用ID
    const cacheKey = `partner-status:${req.partner.id}:${applicationId}`;
    
    // 尝试从缓存获取数据
    const cachedData = memoryCache.get(cacheKey);
    if (cachedData) {
      // 移除日志记录
      return res.json(cachedData);
    }
    
    // 从数据库查询状态
    const application = await PartnerApplication.findOne({
      where: { 
        id: applicationId,
        partner_id: req.partner.id
      },
      include: [{
        model: PartnerInfo,
        as: 'partnerInfo'
      }]
    });
    
    // 如果找不到应用，返回错误
    if (!application) {
      return res.status(404).json({
        success: false,
        message: '找不到指定的应用',
        code: 'NOT_FOUND'
      });
    }
    
    // 构建响应数据
    const statusData = {
      success: true,
      data: {
        applicationId: application.id,
        status: application.status,
        name: application.name,
        type: application.type,
        createdAt: application.createdAt,
        lastUpdated: application.updatedAt,
        partner: {
          id: application.partner_id,
          name: application.partnerInfo?.company_name || '未知',
          status: application.partnerInfo?.status || 'unknown'
        },
        details: {
          approvedAt: application.approved_at,
          rejectedAt: application.rejected_at,
          rejectionReason: application.rejection_reason,
          notes: application.notes
        }
      }
    };
    
    // 存入缓存，有效期5分钟
    memoryCache.set(cacheKey, statusData, 5 * 60);
    
    return res.json(statusData);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
      code: 'BAD_REQUEST'
    });
  }
};

/**
 * 取消申请
 */
const cancelApplication = async (req, res) => {
  try {
    const { id } = req.params;
    
    // 从数据库查询申请
    const application = await PartnerApplication.findByPk(id);
    
    // 如果找不到申请，返回错误
    if (!application) {
      return res.status(404).json({
        success: false,
        message: '找不到指定的申请',
        code: 'NOT_FOUND'
      });
    }
    
    // 检查申请是否已经被处理
    if (application.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: '只能取消待处理的申请',
        code: 'INVALID_STATUS'
      });
    }
    
    // 检查是否有权限取消此申请
    const isAdmin = req.user && req.user.roles && req.user.roles.includes('admin');
    const isOwner = req.user && req.user.id === application.user_id;
    
    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: '您没有权限取消此申请',
        code: 'FORBIDDEN'
      });
    }
    
    // 更新申请状态为cancelled
    await application.update({
      status: 'cancelled',
      updated_at: new Date()
    });
    
    // 清除相关缓存
    const cacheKey = `partner-status:${application.id}`;
    memoryCache.del(cacheKey);
    
    return res.json({
      success: true,
      message: '申请已成功取消',
      data: {
        id: application.id,
        status: 'cancelled'
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: '取消申请时发生错误',
      code: 'SERVER_ERROR'
    });
  }
};

module.exports = {
  getStatus,
  cancelApplication
}; 