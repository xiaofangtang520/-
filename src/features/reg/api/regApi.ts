import { http } from '@/features/login/api/axios-config';
import type { AuthResponse, RegisterPayload } from '../types';

/**
 * 注册相关API
 */
export const registerApi = {
  /**
   * 用户注册
   * @param payload 注册信息
   * @returns Promise<AuthResponse>
   */
  async register(payload: RegisterPayload): Promise<AuthResponse> {
    try {
      const response = await http.post('/auth/register', payload);
      return response.data;
    } catch (error: any) {
      console.error('注册API错误:', error);

      // 如果有后端返回的详细错误信息，构造一个更有信息量的错误对象
      if (error.response && error.response.data && error.response.data.error) {
        const apiError = new Error(error.response.data.error);
        // 添加额外的错误信息
        (apiError as any).field = error.response.data.field;
        (apiError as any).status = error.response.data.status;
        (apiError as any).originalError = error;
        throw apiError;
      }

      // 否则抛出原始错误
      throw error;
    }
  },

  /**
   * 验证邀请码
   * @param code 邀请码
   * @returns Promise<{valid: boolean, message?: string, errorType?: string}>
   */
  async validateInviteCode(code: string): Promise<{valid: boolean, message?: string, errorType?: string}> {
    console.log('验证邀请码:', code);

    try {
      // 修改参数名为code以匹配后端要求
      console.log('请求API:', '/invitation/verify-code', {code});
      const response = await http.post('/invitation/verify-code', { code });
      console.log('验证成功:', response.data);

      return {
        valid: true,
        message: '邀请码有效'
      };
    } catch (error: any) {
      console.error('验证失败:', error);

      // 输出详细的错误信息
      if (error.response) {
        const status = error.response.status;
        console.log('错误响应状态码:', status);
        console.log('错误响应数据:', JSON.stringify(error.response.data, null, 2));

        // 根据不同状态码提供不同的错误信息和错误类型
        let message = '';
        let errorType = '';

        switch(status) {
          case 400:
            message = error.response.data?.error || '请求参数错误';
            errorType = 'invalid_request';
            break;
          case 404:
            message = error.response.data?.error || '无效的邀请码';
            errorType = 'invalid_code';
            break;
          case 429:
            message = error.response.data?.error || '请求过于频繁，请稍后再试';
            errorType = 'rate_limit';
            break;
          case 500:
            message = '服务器内部错误，请稍后重试';
            errorType = 'server_error';
            break;
          default:
            message = error.response.data?.error || '验证失败';
            errorType = 'unknown_error';
        }

        return {
          valid: false,
          message,
          errorType
        };
      } else {
        return {
          valid: false,
          message: '网络连接异常，请检查网络',
          errorType: 'network_error'
        };
      }
    }
  }
};

export default registerApi;
