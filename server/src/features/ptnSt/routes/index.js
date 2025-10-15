/**
 * 合作伙伴状态路由
 * 提供合作伙伴状态API的路由定义
 */

const express = require('express');
const Joi = require('joi');
const { authenticateToken, checkPartnerOrAdmin } = require('../middleware/ptnStAuth');
const statusController = require('../controllers/ptnStStatus');
const router = express.Router();
const partnerStatusRoutes = require('./ptnStPartner');

// 创建内联的状态请求验证函数
const validateStatusRequest = (req, res, next) => {
  const schema = Joi.object({
    applicationId: Joi.number().integer().positive().required()
      .messages({
        'number.base': '应用ID必须是一个数字',
        'number.integer': '应用ID必须是一个整数',
        'number.positive': '应用ID必须是一个正数',
        'any.required': '应用ID不能为空'
      })
  });
  
  const { error } = schema.validate(req.query);
  if (error) {
    return res.status(400).json({
      success: false,
      code: 'INVALID_STATUS_REQUEST',
      message: '无效的状态请求: ' + error.message
    });
  }
  
  next();
};

// 参数验证模式
const applicationIdSchema = Joi.object({
  id: Joi.number().integer().positive().required()
    .messages({
      'number.base': 'ID必须是一个数字',
      'number.integer': 'ID必须是一个整数',
      'number.positive': 'ID必须是一个正数',
      'any.required': 'ID不能为空'
    })
});

// 创建简单的请求日志中间件
const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  // 为每个响应添加一个完成事件监听器
  res.on('finish', () => {
    const duration = Date.now() - start;
    // 移除日志记录
  });
  
  next();
};

// 错误处理中间件
const errorHandler = (err, req, res, next) => {
  // 如果已经发送了响应，跳过此中间件
  if (res.headersSent) {
    return next(err);
  }
  
  // 移除日志记录
  
  // 返回标准化的错误响应
  const statusCode = err.statusCode || 500;
  
  return res.status(statusCode).json({
    success: false,
    message: err.message || '处理请求时发生错误',
    code: err.code || 'SERVER_ERROR'
  });
};

// 应用通用中间件
router.use(requestLogger);

// 应用身份验证中间件
router.use(authenticateToken);

// 获取申请状态
router.get('/status', statusController.getStatus);

// 取消申请 - 需要合作伙伴或管理员权限
router.post(
  '/:id/cancel', 
  // 先验证参数，再检查权限，最后处理请求
  (req, res, next) => {
    const { error } = applicationIdSchema.validate(req.params);
    if (error) {
      // 移除日志记录
      return res.status(400).json({
        success: false,
        code: 'PARTNER_STATUS_INVALID_ID',
        message: '无效的申请ID: ' + error.message
      });
    }
    next();
  },
  checkPartnerOrAdmin, 
  statusController.cancelApplication
);

// 应用错误处理中间件
router.use(errorHandler);

// 使用子路由
router.use(partnerStatusRoutes);

module.exports = router; 