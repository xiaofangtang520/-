import { http } from '@/features/login/api/axios-config';

/**
 * 找回密码相关API
 */
export const forgotPasswordApi = {
  /**
   * 找回密码
   * @param email 用户邮箱
   * @returns Promise<{success: boolean, message?: string}>
   */
  async forgotPassword(email: string): Promise<{ success: boolean; message?: string }> {
    try {
      console.log('找回密码请求:', { email });
      const response = await http.post('/auth/forgot-password', { email });
      console.log('找回密码响应:', response.data);
      
      return {
        success: true,
        message: response.data.message || '重置密码链接已发送到您的邮箱'
      };
    } catch (error: any) {
      console.error('找回密码请求失败:', error);
      
      if (error.response && error.response.data && error.response.data.error) {
        return {
          success: false,
          message: error.response.data.error
        };
      }
      
      return {
        success: false,
        message: '请求失败，请稍后重试'
      };
    }
  },
  
  /**
   * 重置密码
   * @param token 重置密码令牌
   * @param password 新密码
   * @returns Promise<{success: boolean, message?: string}>
   */
  async resetPassword(token: string, password: string): Promise<{ success: boolean; message?: string }> {
    try {
      console.log('重置密码请求');
      const response = await http.post('/auth/reset-password', { token, password });
      console.log('重置密码响应:', response.data);
      
      return {
        success: true,
        message: response.data.message || '密码重置成功'
      };
    } catch (error: any) {
      console.error('重置密码请求失败:', error);
      
      if (error.response && error.response.data && error.response.data.error) {
        return {
          success: false,
          message: error.response.data.error
        };
      }
      
      return {
        success: false,
        message: '密码重置失败，请稍后重试'
      };
    }
  }
};

export default forgotPasswordApi; 