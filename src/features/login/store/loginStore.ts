import { useCommonAuthStore } from './loginAuthStore';
import { ElMessage } from 'element-plus';
import { defineStore } from 'pinia';
import { loginApi } from '../api';
import type { LoginPayload, LoginState } from '../types';

/**
 * 登录状态管理
 */
export const useLoginStore = defineStore('login', {
  state: (): LoginState => ({
    loading: false,
    error: null
  }),
  
  actions: {
    /**
     * 用户登录
     * @param payload 登录信息
     */
    async login(payload: LoginPayload) {
      this.loading = true;
      this.error = null;
      
      console.log('【LoginStore】开始登录流程');
      
      try {
        const response = await loginApi.login(payload);
        console.log('【LoginStore】API登录成功，响应数据:', response);
        
        // 更新共享认证状态
        const authStore = useCommonAuthStore();
        if (response.token) {
          authStore.setToken(response.token);
        } else if (response.tokens?.accessToken) {
          authStore.setToken(response.tokens.accessToken);
        }
        
        // 确保user对象包含必要的字段再设置
        if (response.user) {
          const adaptedUser = {
            ...response.user,
            createdAt: response.user.createdAt || new Date().toISOString(),
            id: typeof response.user.id === 'string' ? parseInt(response.user.id, 10) : response.user.id,
            role: (response.user.role as import('../types').UserRole)
          };
          authStore.setUser(adaptedUser);
        }
        
        ElMessage.success('登录成功');
        
        // 获取重定向路径，默认为首页
        const urlParams = new URLSearchParams(window.location.search);
        const redirectPath = urlParams.get('redirect') || '/';
        console.log('【LoginStore】准备跳转到:', redirectPath);
        
        // 使用location重定向
        window.location.href = redirectPath;
        
        return response;
      } catch (error) {
        console.error('【LoginStore】登录失败:', error);
        this.error = error instanceof Error ? error.message : '登录失败';
        throw error;
      } finally {
        this.loading = false;
        console.log('【LoginStore】登录流程结束');
      }
    }
  }
}); 