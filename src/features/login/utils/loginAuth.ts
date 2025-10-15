import axios from 'axios';
import { ElMessage } from 'element-plus';

// Token相关的存储键名
const ACCESS_TOKEN_KEY = 'token';
const REFRESH_TOKEN_KEY = 'refreshToken';
const IS_PARTNER_KEY = 'isPartner';

/**
 * 获取访问令牌
 */
export const getAccessToken = (): string | null => {
  const token = localStorage.getItem(ACCESS_TOKEN_KEY);
  if (token) {
    return token;
  }
  console.log('【Auth】未获取到Token');
  return null;
};

/**
 * 获取刷新令牌
 */
export const getRefreshToken = (): string | null => {
  const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
  if (refreshToken) {
    return refreshToken;
  }
  console.log('【Auth】未获取到刷新Token');
  return null;
};

/**
 * 保存访问令牌
 * @param token 访问令牌
 */
export const saveAccessToken = (token: string): void => {
  // 检查token是否带有Bearer前缀，如果有则去除
  let tokenToStore = token;
  if (tokenToStore && tokenToStore.startsWith('Bearer ')) {
    tokenToStore = tokenToStore.substring(7);
  }
  localStorage.setItem(ACCESS_TOKEN_KEY, tokenToStore);
};

/**
 * 保存刷新令牌
 * @param refreshToken 刷新令牌
 */
export const saveRefreshToken = (refreshToken: string): void => {
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
};

/**
 * 保存认证信息
 * @param accessToken 访问令牌
 * @param refreshToken 刷新令牌
 */
export const saveAuthTokens = (accessToken: string, refreshToken: string): void => {
  saveAccessToken(accessToken);
  saveRefreshToken(refreshToken);
};

/**
 * 检查用户是否是合作伙伴
 */
export const isPartner = (): boolean => {
  const partnerState = localStorage.getItem(IS_PARTNER_KEY);
  console.log('【Auth】检查合作伙伴状态:', partnerState);
  return partnerState === 'true';
};

/**
 * 设置用户的合作伙伴状态
 * @param status 是否是合作伙伴
 */
export const setPartnerStatus = (status: boolean): void => {
  if (status) {
    console.log('【Auth】设置用户为合作伙伴');
    localStorage.setItem(IS_PARTNER_KEY, 'true');
  } else {
    console.log('【Auth】清除用户合作伙伴状态');
    localStorage.removeItem(IS_PARTNER_KEY);
  }
  console.log('【Auth】设置后的合作伙伴状态:', localStorage.getItem(IS_PARTNER_KEY));
};

/**
 * 清除认证信息
 */
export const clearAuthTokens = (): void => {
  console.log('【Auth】清除认证信息开始', '调用栈:', new Error().stack);
  console.log('【Auth】移除localStorage中的token');
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  console.log('【Auth】移除localStorage中的refreshToken');
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  // 也清除合作伙伴状态
  console.log('【Auth】移除localStorage中的合作伙伴状态');
  localStorage.removeItem(IS_PARTNER_KEY);
  console.log('【Auth】清除认证信息完成');
  
  // 触发storage事件以便其他窗口捕获
  const storageEvent = document.createEvent('StorageEvent');
  storageEvent.initStorageEvent('storage', false, false, ACCESS_TOKEN_KEY, 
                              localStorage.getItem(ACCESS_TOKEN_KEY), 
                              null, window.location.href, window.localStorage);
  console.log('【Auth】触发storage事件');                            
  window.dispatchEvent(storageEvent);
};

/**
 * 检查用户是否已认证
 */
export const isAuthenticated = (): boolean => {
  const token = getAccessToken();
  const isAuth = !!token;
  return isAuth;
};

/**
 * 刷新访问令牌
 * @returns 新的访问令牌
 */
export const refreshToken = async (): Promise<string | null> => {
  try {
    const refreshTokenValue = getRefreshToken();
    const accessTokenValue = getAccessToken();
    
    if (!refreshTokenValue) {
      console.log('【Auth】无可用的刷新Token');
      throw new Error('No refresh token available');
    }
    
    // 使用直接的axios实例，不使用封装的http实例，避免循环依赖
    const response = await axios.post('/api/login/refresh-token', { 
      refreshToken: refreshTokenValue 
    });
    
    if (response.data && response.data.accessToken) {
      const newAccessToken = response.data.accessToken;
      saveAccessToken(newAccessToken);
      return newAccessToken;
    }
    
    if (response.data && response.data.data && response.data.data.accessToken) {
      const newAccessToken = response.data.data.accessToken;
      saveAccessToken(newAccessToken);
      return newAccessToken;
    }
    
    // 处理简单成功响应 - 如果后端只返回{success:true}表示token仍然有效
    if (response.data && response.data.success === true) {
      // 返回当前token，表示刷新成功
      return accessTokenValue;
    }
    
    console.log('【Auth】Token刷新失败: 响应格式错误');
    console.log('【Auth】响应数据:', JSON.stringify(response.data));
    
    return null;
  } catch (error) {
    console.error('【Auth】刷新Token失败:', error);
    ElMessage.error('登录已过期，请重新登录');
    clearAuthTokens();
    return null;
  }
}; 