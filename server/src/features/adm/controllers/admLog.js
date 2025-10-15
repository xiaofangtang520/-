const { AppError, catchAsync } = require('../utils/admError');
const { OperationLog, LoginRecord, User, sequelize } = require('../models');
const { Op } = require('sequelize');

/**
 * 获取操作日志
 * @route GET /api/admin/logs/operation
 */
const getOperationLogs = catchAsync(async (req, res, next) => {
  const { 
    page = 1, 
    pageSize = 20, 
    startDate, 
    endDate, 
    userId, 
    module, 
    action, 
    status 
  } = req.query;
  
  try {
    // 构建查询条件
    const whereClause = {};
    
    // 时间范围过滤
    if (startDate || endDate) {
      whereClause.created_at = {};
      if (startDate) {
        whereClause.created_at[Op.gte] = new Date(startDate);
      }
      if (endDate) {
        whereClause.created_at[Op.lte] = new Date(endDate);
      }
    }
    
    // 用户过滤
    if (userId) {
      whereClause.user_id = userId;
    }
    
    // 模块过滤
    if (module) {
      whereClause.module = module;
    }
    
    // 操作过滤
    if (action) {
      whereClause.action = action;
    }
    
    // 状态过滤
    if (status) {
      whereClause.status = status;
    }
    
    // 查询日志数据（带分页）
    const { count, rows } = await OperationLog.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'email', 'role']
        }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(pageSize),
      offset: (parseInt(page) - 1) * parseInt(pageSize)
    });
    
    return res.status(200).json({
      success: true,
      total: count,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      logs: rows
    });
  } catch (error) {
    return next(new AppError(`获取操作日志失败: ${error.message}`, 500));
  }
});

/**
 * 获取登录日志
 * @route GET /api/admin/logs/login
 */
const getLoginLogs = catchAsync(async (req, res, next) => {
  const { 
    page = 1, 
    pageSize = 20, 
    startDate, 
    endDate, 
    userId, 
    ip 
  } = req.query;
  
  try {
    // 构建查询条件
    const whereClause = {};
    
    // 时间范围过滤
    if (startDate || endDate) {
      whereClause.login_time = {};
      if (startDate) {
        whereClause.login_time[Op.gte] = new Date(startDate);
      }
      if (endDate) {
        whereClause.login_time[Op.lte] = new Date(endDate);
      }
    }
    
    // 用户过滤
    if (userId) {
      whereClause.user_id = userId;
    }
    
    // IP过滤
    if (ip) {
      whereClause.ip_address = { [Op.like]: `%${ip}%` };
    }
    
    // 查询登录日志（带分页）
    const { count, rows } = await LoginRecord.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'username', 'email', 'role']
        }
      ],
      order: [['login_time', 'DESC']],
      limit: parseInt(pageSize),
      offset: (parseInt(page) - 1) * parseInt(pageSize)
    });
    
    return res.status(200).json({
      success: true,
      total: count,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      logs: rows
    });
  } catch (error) {
    return next(new AppError(`获取登录日志失败: ${error.message}`, 500));
  }
});

/**
 * 记录操作日志的中间件
 * @param {string} module 模块名称
 * @param {string} action 操作名称
 * @param {string} description 操作描述
 */
const logOperation = (module, action, description) => {
  return async (req, res, next) => {
    // 保存原始的end方法
    const originalEnd = res.end;
    
    // 重写res.end方法以捕获响应信息
    res.end = async function(chunk, encoding) {
      // 恢复原始end方法
      res.end = originalEnd;
      
      try {
        // 获取状态码和响应数据
        const statusCode = res.statusCode;
        const isSuccess = statusCode >= 200 && statusCode < 400;
        
        // 创建日志记录
        await OperationLog.create({
          user_id: req.user ? req.user.id : null,
          ip_address: req.ip || req.connection.remoteAddress,
          action: action,
          module: module,
          description: description || `${action} in ${module}`,
          request_data: JSON.stringify(req.body),
          status: isSuccess ? 'success' : 'failure',
          error_message: !isSuccess ? chunk.toString() : null,
          user_agent: req.headers['user-agent']
        });
      } catch (error) {
        console.error('记录操作日志失败:', error);
      }
      
      // 调用原始的end方法完成响应
      return originalEnd.call(this, chunk, encoding);
    };
    
    next();
  };
};

module.exports = {
  getOperationLogs,
  getLoginLogs,
  logOperation
}; 