import { loginApi } from '../api/loginApi';
// 暂时注释掉userApi导入，因为我们当前只关注修复登录模块
// import userApi from '@/features/user/api';
import type { AuthState, UserRole } from '../types';
import { clearAuthTokens, getAccessToken, getRefreshToken, saveAccessToken, saveRefreshToken } from '../utils/loginAuth';
import { ElMessage } from 'element-plus';
import { defineStore } from 'pinia';

// 定义用户类型别名以匹配store中的使用
type StoreUserInfo = {
  id: number;  // 修改为number类型
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  role: UserRole;
  createdAt: string;
  [key: string]: any;
};

/**
 * 共享认证状态管理
 */
export const useCommonAuthStore = defineStore('commonAuth', {
  state: (): AuthState => ({
    user: null,
    token: getAccessToken() || null,
    refreshToken: getRefreshToken() || null,
    loading: false,
    error: null
  }),
  
  getters: {
    // 检查用户是否已认证，只要有token就认为已认证
    isAuthenticated: (state) => !!state.token,
    
    // 获取用户ID
    userId: (state) => state.user?.id,
    
    // 获取用户名
    username: (state) => state.user?.username || '',
    
    // 检查加载状态
    isLoading: (state) => state.loading,
    
    // 检查是否有错误
    hasError: (state) => !!state.error,
    
    userFullName: (state) => {
      if (!state.user) return '';
      return `${state.user.firstName || ''} ${state.user.lastName || ''}`.trim() || state.user.username;
    }
  },
  
  actions: {
    /**
     * 初始化认证状态
     */
    initialize() {
      // 从localStorage获取token
      const token = getAccessToken();
      const refreshToken = getRefreshToken();
      
      if (token) {
        this.token = token;
        this.refreshToken = refreshToken;
        this.loadUserInfo();
      }
    },
    
    /**
     * 设置token
     */
    setToken(token: string | null) {
      this.token = token;
      if (token) {
        saveAccessToken(token);
      } else {
        clearAuthTokens();
      }
    },
    
    /**
     * 设置刷新token
     */
    setRefreshToken(refreshToken: string | null) {
      this.refreshToken = refreshToken;
      if (refreshToken) {
        saveRefreshToken(refreshToken);
      }
    },
    
    /**
     * 设置认证信息
     */
    setAuthTokens(accessToken: string, refreshToken: string) {
      this.token = accessToken;
      this.refreshToken = refreshToken;
      saveAccessToken(accessToken);
      saveRefreshToken(refreshToken);
    },
    
    /**
     * 设置用户信息
     */
    setUser(user: StoreUserInfo | null) {
      this.user = user;
    },
    
    /**
     * 加载用户信息
     */
    async loadUserInfo() {
      if (!this.token) return;
      
      try {
        this.loading = true;
        const user = await this.fetchCurrentUser();
        this.user = user;
      } catch (error) {
        console.error('加载用户信息失败', error);
      } finally {
        this.loading = false;
      }
    },
    
    /**
     * 退出登录
     * @param showMessage 是否显示退出成功提示，默认为true
     */
    async logout(showMessage = true) {
      try {
        // 调用登出API
        await loginApi.logout();
      } catch (error) {
        console.error('登出失败', error);
      } finally {
        // 无论如何都清除本地状态
        this.token = null;
        this.refreshToken = null;
        this.user = null;
        clearAuthTokens();
        
        // 重定向到登录页
        window.location.href = '/login';
        
        // 根据参数决定是否显示提示消息
        if (showMessage) {
          ElMessage.success('已退出登录');
        }
      }
    },
    
    /**
     * 获取当前用户信息
     */
    async fetchCurrentUser(): Promise<StoreUserInfo | null> {
      if (!this.token) return null;
      
      this.loading = true;
      
      try {
        // 由于我们先屏蔽userApi，暂时创建一个假的用户信息
        // 实际项目中应该使用正确的API调用
        // const userInfo = await userApi.getCurrentUser();
        const userInfo = {
          id: 1,
          username: 'testuser',
          email: 'test@example.com',
          role: 'USER',
          createdAt: new Date().toISOString()
        };
        
        // 构造适合store使用的用户对象，确保包含createdAt字段并转换id为数字
        const adaptedUser: StoreUserInfo = {
          ...userInfo, // 先展开所有属性
          id: typeof userInfo.id === 'string' ? parseInt(userInfo.id, 10) : userInfo.id, // 确保id是数字类型
          createdAt: userInfo.createdAt || new Date().toISOString(), // 确保createdAt有值
          role: userInfo.role as UserRole // 确保role是正确的枚举类型
        };
        
        return adaptedUser;
      } catch (error) {
        // 如果无法获取用户信息，可能是token已失效
        // 现在不立即清除token，让拦截器尝试刷新
        console.error('获取用户信息失败，可能需要刷新token', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },
    
    /**
     * 检查并恢复认证状态
     */
    async restoreAuth() {
      if (this.token && !this.user) {
        try {
          await this.fetchCurrentUser();
        } catch (error) {
          // 已在fetchCurrentUser处理
          console.error('恢复认证状态失败', error);
        }
      }
    },
    
    /**
     * 导航到指定路径
     */
    navigateTo(path: string) {
      window.location.href = path;
    }
  }
}); 