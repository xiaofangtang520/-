/**
 * 登录模块格式化工具函数
 * 
 * 提供以下功能：
 * - 用户数据格式化
 * - 响应数据格式化
 * - 错误响应格式化
 */

'use strict';

/**
 * 格式化用户数据
 * 移除敏感字段，只返回客户端需要的数据
 * 
 * @param {Object} user - 数据库用户对象
 * @param {Object} options - 格式化选项
 * @returns {Object} 格式化后的用户数据
 */
const formatUserData = (user, options = {}) => {
  if (!user) return null;

  const { includeDetails = false } = options;

  // 基本用户数据
  const formattedUser = {
    id: user.id,
    username: user.username,
    displayName: user.display_name || user.username,
    email: user.email,
    phone: user.phone,
    avatar: user.avatar,
    createdAt: user.created_at,
    lastLogin: user.last_login,
    status: user.status,
    isVerified: Boolean(user.is_verified),
    roles: user.roles || [],
    permissions: user.permissions || []
  };

  // 包含详细信息（如果需要）
  if (includeDetails) {
    formattedUser.profile = {
      firstName: user.first_name,
      lastName: user.last_name,
      fullName: user.full_name || `${user.first_name || ''} ${user.last_name || ''}`.trim(),
      bio: user.bio,
      address: user.address,
      company: user.company,
      position: user.position,
      website: user.website,
      socialLinks: user.social_links || {}
    };
    
    formattedUser.preferences = user.preferences || {};
    formattedUser.settings = user.settings || {};
  }

  return formattedUser;
};

/**
 * 格式化登录响应数据
 * 
 * @param {Object} data - 登录数据
 * @param {Object} options - 格式化选项
 * @returns {Object} 格式化后的响应数据
 */
const formatLoginResponse = (data, options = {}) => {
  const { tokens, user, mfaRequired = false, mfaToken = null } = data;
  
  const response = {
    success: true
  };

  // 包含用户数据（如果存在）
  if (user) {
    response.user = formatUserData(user, options);
  }

  // 包含令牌数据（如果存在）
  if (tokens) {
    response.tokens = {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiresIn: tokens.expiresIn
    };
  }

  // 处理MFA相关数据
  if (mfaRequired) {
    response.mfaRequired = true;
    response.mfaToken = mfaToken;
  }

  return response;
};

/**
 * 格式化成功响应
 * 
 * @param {*} data - 响应数据
 * @param {string} message - 成功消息
 * @returns {Object} 格式化后的成功响应
 */
const formatSuccessResponse = (data = null, message = 'Success') => {
  const response = {
    success: true,
    message
  };

  if (data !== null) {
    response.data = data;
  }

  return response;
};

/**
 * 格式化错误响应
 * 
 * @param {string} message - 错误消息
 * @param {number} statusCode - HTTP状态码
 * @param {*} details - 错误详情
 * @returns {Object} 格式化后的错误响应
 */
const formatErrorResponse = (message = 'Error', statusCode = 400, details = null) => {
  const response = {
    success: false,
    error: {
      message,
      statusCode
    }
  };

  if (details !== null) {
    response.error.details = details;
  }

  return response;
};

/**
 * 统一API响应格式
 * 
 * @param {boolean} success - 请求是否成功
 * @param {*} data - 响应数据
 * @param {string} message - 响应消息
 * @param {Object} meta - 元数据（如分页信息）
 * @returns {Object} 格式化后的API响应
 */
const formatApiResponse = (success = true, data = null, message = '', meta = null) => {
  const response = {
    success,
    message: message || (success ? 'Success' : 'Error')
  };

  if (data !== null) {
    response.data = data;
  }

  if (meta !== null) {
    response.meta = meta;
  }

  return response;
};

module.exports = {
  formatUserData,
  formatLoginResponse,
  formatSuccessResponse,
  formatErrorResponse,
  formatApiResponse
}; 