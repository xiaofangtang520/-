/**
 * 用户校验与验证中间件
 */

// 用户名校验
function validateUsername(username) {
  return typeof username === 'string' && username.length >= 3 && username.length <= 20;
}

// 邮箱校验
function validateEmail(email) {
  return typeof email === 'string' && /^[\w.-]+@[\w.-]+\.[A-Za-z]{2,}$/.test(email);
}

// 密码校验
function validatePassword(password) {
  return typeof password === 'string' && password.length >= 6 && password.length <= 32;
}

// 手机号校验
function validatePhone(phone) {
  return typeof phone === 'string' && /^1[3-9]\d{9}$/.test(phone);
}

// 创建验证中间件
const createValidationMiddleware = (validations) => {
  return (req, res, next) => {
    const errors = [];
    for (const [field, validator] of Object.entries(validations)) {
      const value = req.body[field];
      if (!validator(value)) {
        errors.push(`Invalid ${field}`);
      }
    }
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        errors
      });
    }
    next();
  };
};

const validateUserCreation = createValidationMiddleware({
  username: validateUsername,
  email: validateEmail,
  password: validatePassword
});

const validateUserUpdate = createValidationMiddleware({
  username: (val) => !val || validateUsername(val),
  email: (val) => !val || validateEmail(val)
});

const validatePasswordChange = createValidationMiddleware({
  currentPassword: validatePassword,
  newPassword: validatePassword
});

module.exports = {
  validateUserCreation,
  validateUserUpdate,
  validatePasswordChange,
  validators: {
    validateEmail,
    validateUsername,
    validatePassword,
    validatePhone
  }
}; 