const { body, validationResult } = require('express-validator');
const { AppError } = require('../utils/ptnAppError');

// 验证合作伙伴申请数据
const validatePartnerApplication = [
  body('apply_type')
    .isIn(['company', 'personal'])
    .withMessage('申请类型必须是公司或个人'),
  
  body('company_name')
    .if(body('apply_type').equals('company'))
    .notEmpty()
    .withMessage('公司名称不能为空')
    .isLength({ max: 50 })
    .withMessage('公司名称不能超过50个字符'),
  
  body('personal_name')
    .if(body('apply_type').equals('personal'))
    .notEmpty()
    .withMessage('个人名称不能为空')
    .isLength({ max: 20 })
    .withMessage('个人名称不能超过20个字符'),
  
  body('contact_person')
    .notEmpty()
    .withMessage('联系人不能为空')
    .isLength({ max: 50 })
    .withMessage('联系人名称不能超过50个字符'),
  
  body('contact_phone')
    .notEmpty()
    .withMessage('联系电话不能为空')
    .matches(/^1[3-9]\d{9}$/)
    .withMessage('请输入有效的手机号码'),
  
  body('email')
    .notEmpty()
    .withMessage('电子邮箱不能为空')
    .isEmail()
    .withMessage('请输入有效的电子邮箱'),
  
  body('agreement')
    .custom(value => {
      // 接受布尔值true或字符串'true'或数字1
      return value === true || value === 'true' || value === 1 || value === '1';
    })
    .withMessage('请同意合作伙伴协议'),
  
  // 处理验证结果
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errorMessages = errors.array().map(err => err.msg);
      console.log('[validators.js:行号48] 验证失败，错误信息:', errorMessages);
      return next(new AppError(errorMessages[0], 400));
    }
    console.log('[validators.js:行号51] 表单验证通过');
    next();
  }
];

module.exports = {
  validatePartnerApplication
}; 