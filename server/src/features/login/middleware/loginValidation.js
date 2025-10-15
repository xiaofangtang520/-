/**
 * 登录请求验证中间件 - 功能说明：
 * 
 * 1. 核心功能：
 *    - 登录请求参数验证
 *    - 令牌刷新请求验证
 *    - MFA验证请求验证
 * 
 * 2. 验证内容：
 *    - 必填字段检查
 *    - 数据类型验证
 *    - 格式规范验证
 *    - 长度限制检查
 * 
 * 3. 错误处理：
 *    - 参数缺失错误
 *    - 格式错误
 *    - 验证失败错误
 * 
 * 4. 安全特性：
 *    - 输入净化
 *    - 类型检查
 *    - 长度限制
 */

const { InvalidLoginParamsError } = require('../utils/errors/loginErrors');
const { logToFile } = require('../models/loginUserModel');
const logger = require('../utils/loginLogger').forModule('VALIDATION');

/**
 * 验证登录请求参数
 * 
 * 检查必填字段是否存在，并验证格式
 * 
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - Express下一个中间件函数
 */
const validateLoginRequest = (req, res, next) => {
  const { username, password } = req.body;

  // 验证用户名
  if (!username || typeof username !== 'string') {
    return res.status(400).json({
      success: false,
      message: '用户名不能为空',
      error: 'INVALID_USERNAME'
    });
  }

  // 验证密码
  if (!password || typeof password !== 'string') {
    return res.status(400).json({
      success: false,
      message: '密码不能为空',
      error: 'INVALID_PASSWORD'
    });
  }

  // 验证用户名长度
  if (username.length < 3 || username.length > 50) {
    return res.status(400).json({
      success: false,
      message: '用户名长度必须在3-50个字符之间',
      error: 'INVALID_USERNAME_LENGTH'
    });
  }

  // 验证密码长度
  if (password.length < 6 || password.length > 50) {
    return res.status(400).json({
      success: false,
      message: '密码长度必须在6-50个字符之间',
      error: 'INVALID_PASSWORD_LENGTH'
    });
  }

  // 验证通过
  next();
};

/**
 * 验证令牌刷新请求参数
 * 
 * 检查刷新令牌是否存在
 * 
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - Express下一个中间件函数
 */
const validateRefreshTokenRequest = (req, res, next) => {
  const { refreshToken } = req.body;

  if (!refreshToken || typeof refreshToken !== 'string') {
    return res.status(400).json({
      success: false,
      message: '刷新令牌不能为空',
      error: 'INVALID_REFRESH_TOKEN'
    });
  }

  next();
};

/**
 * 验证多因素认证请求参数
 * 
 * 检查MFA令牌和验证码是否存在
 * 
 * @param {Object} req - Express请求对象
 * @param {Object} res - Express响应对象
 * @param {Function} next - Express下一个中间件函数
 */
const validateMfaRequest = (req, res, next) => {
  logger.info('调用validateMfaRequest中间件');
  try {
    const { mfaToken, verificationCode } = req.body;
    logger.debug('请求参数: mfaToken=' + (mfaToken ? '有值' : '未提供') + ', verificationCode=' + (verificationCode ? '有值' : '未提供'));
    const errors = [];
    
    if (!mfaToken) {
      errors.push({
        field: 'mfaToken',
        message: 'MFA令牌是必填项'
      });
    }
    
    if (!verificationCode) {
      errors.push({
        field: 'verificationCode',
        message: '验证码是必填项'
      });
    } else if (!/^\d{6}$/.test(verificationCode)) {
      errors.push({
        field: 'verificationCode',
        message: '验证码必须是6位数字'
      });
    }
    
    if (errors.length > 0) {
      logger.warn('多因素认证参数验证失败: ' + JSON.stringify(errors));
      throw new InvalidLoginParamsError('多因素认证参数验证失败', errors);
    }
    
    logger.info('多因素认证参数验证通过');
    next();
  } catch (error) {
    logger.error('多因素认证参数验证异常: ' + error.message);
    logger.logError(error);
    if (!(error instanceof InvalidLoginParamsError)) {
      error = new InvalidLoginParamsError('验证多因素认证请求时发生错误', [{
        field: 'general',
        message: error.message
      }]);
    }
    next(error);
  }
};

/**
 * 登录验证函数 - 路由中使用的名称
 * 这是validateLoginRequest的别名，确保兼容现有路由
 */
const validateLogin = validateLoginRequest;

module.exports = {
  validateLogin,
  validateLoginRequest,
  validateRefreshTokenRequest,
  validateMfaRequest
}; 