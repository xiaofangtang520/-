const { body, validationResult } = require('express-validator');
const invError = require('../utils/invErrHandler');

/**
 * 验证结果处理中间件
 */
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const firstError = errors.array()[0];
    return next(new invError(firstError.msg, 400, firstError.param));
  }
  next();
};

/**
 * 验证邀请码验证规则
 */
const verifyInvitationCodeValidation = [
  body('code')
    .trim()
    .notEmpty().withMessage('邀请码不能为空')
    .isLength({ min: 8, max: 16 }).withMessage('邀请码长度必须在8-16个字符之间')
    .isAlphanumeric().withMessage('邀请码只能包含字母和数字'),
  validateRequest
];

module.exports = {
  validateRequest,
  verifyInvitationCodeValidation
}; 