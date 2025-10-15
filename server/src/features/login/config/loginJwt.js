/**
 * JWT认证配置模块
 * 
 * 功能说明：
 * 1. 配置JWT令牌的生成和验证规则
 * 2. 管理访问令牌(Access Token)的有效期和算法
 * 3. 管理刷新令牌(Refresh Token)的有效期和策略
 * 4. 根据不同环境（开发、测试、生产）调整配置
 * 
 * 核心配置：
 * - JWT密钥管理
 * - 令牌有效期设置
 * - 加密算法选择
 * - 令牌发行者信息
 * - 环境特定配置
 */

// 导入配置工具
const { 
  logConfigWarning, 
  logConfigError,
  hasJWTWarningShown,
  markJWTWarningShown
} = require('./loginConfigUtil');

const env = process.env.NODE_ENV || 'development';

// 检查环境类型和密钥
const isProduction = env === 'production';
const defaultSecret = 'your-secret-key-for-jwt-please-change-in-production';
const hasValidSecret = isProduction ? !!process.env.JWT_SECRET : true;

// 仅在生产环境且没有秘钥且尚未显示警告时记录警告
if (isProduction && !hasValidSecret && !hasJWTWarningShown()) {
  markJWTWarningShown();
  logConfigWarning('在生产环境中未设置有效的JWT_SECRET环境变量，将使用默认密钥');
}

try {
  const baseJwtConfig = {
    // JWT密钥
    secret: process.env.JWT_SECRET || defaultSecret,
    
    // 加密算法设置
    algorithm: 'HS256',
    issuer: 'denglu-app',
    
    // 访问令牌配置
    accessToken: {
      expiresIn: parseInt(process.env.ACCESS_TOKEN_EXPIRES || '3600', 10), // 1小时
      secret: process.env.ACCESS_TOKEN_SECRET || 'access-token-secret-key',
      type: 'Bearer',
    },
    
    // 刷新令牌配置
    refreshToken: {
      expiresIn: parseInt(process.env.REFRESH_TOKEN_EXPIRES || '604800', 10), // 7天
      secret: process.env.REFRESH_TOKEN_SECRET || 'refresh-token-secret-key',
      rememberMeExpiresIn: 30 * 24 * 60 * 60,
    }
  };

  const envConfig = {
    development: {
      accessToken: {
        expiresIn: 60 * 60,
      },
      refreshToken: {
        expiresIn: 30 * 24 * 60 * 60,
      },
    },
    test: {
      accessToken: {
        expiresIn: 30 * 60,
      },
    },
    production: {
      secret: process.env.JWT_SECRET || defaultSecret,
    },
  };

  const jwtConfig = {
    ...baseJwtConfig,
    ...(envConfig[env] || {}),
    accessToken: {
      ...baseJwtConfig.accessToken,
      ...(envConfig[env]?.accessToken || {})
    },
    refreshToken: {
      ...baseJwtConfig.refreshToken,
      ...(envConfig[env]?.refreshToken || {})
    }
  };

  module.exports = jwtConfig;
} catch (error) {
  // 使用配置工具记录错误
  logConfigError('加载JWT配置失败:', error);
  
  // 提供默认配置，避免应用崩溃
  module.exports = {
    secret: defaultSecret,
    algorithm: 'HS256',
    issuer: 'denglu-app',
    accessToken: {
      expiresIn: 3600,
      secret: 'fallback-access-token-secret',
      type: 'Bearer'
    },
    refreshToken: {
      expiresIn: 604800,
      secret: 'fallback-refresh-token-secret'
    }
  };
} 