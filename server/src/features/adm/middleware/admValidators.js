const { body, validationResult } = require('express-validator');
const { AppError } = require('../utils/admError');

/**
 * 验证结果处理中间件
 */
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const firstError = errors.array()[0];
    return next(new AppError(firstError.msg, 400, firstError.param));
  }
  next();
};

/**
 * 系统公告验证规则
 */
const validateSystemNoticesRequest = [
  body('title')
    .trim()
    .notEmpty().withMessage('公告标题不能为空')
    .isLength({ max: 100 }).withMessage('公告标题不能超过100个字符'),
  
  body('content')
    .trim()
    .notEmpty().withMessage('公告内容不能为空')
    .isLength({ max: 1000 }).withMessage('公告内容不能超过1000个字符'),
  
  body('type')
    .trim()
    .notEmpty().withMessage('公告类型不能为空')
    .isIn(['info', 'warning', 'error']).withMessage('无效的公告类型'),
  
  body('priority')
    .optional()
    .isInt({ min: 1, max: 5 }).withMessage('优先级必须在1-5之间'),
  
  validateRequest
];

module.exports = {
  validateRequest,
  validateSystemNoticesRequest
}; 