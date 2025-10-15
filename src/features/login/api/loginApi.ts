// 从顶层导入login命名空间
import { setUserRole, clearPermission } from '../utils/loginPermission';
import { LoginPayload, AuthResponse } from '../types';
import { httpAuth } from './loginHttpAuth';

// 错误响应接口定义
interface ErrorResponse {
  success: boolean;
  message?: string;
  error?: string;
  stack?: string;
  details?: string;
  time?: string;
  code?: string;
  name?: string;
}

/**
 * 登录相关API
 */
export const loginApi = {
  /**
   * 获取基础URL，用于调试
   */
  getBaseUrl() {
    return httpAuth.defaults.baseURL;
  },

  /**
   * 用户登录
   * @param payload 登录信息
   * @returns Promise<AuthResponse>
   */
  async login(payload: LoginPayload): Promise<AuthResponse> {
    try {
      // 确保请求路径正确
      const loginPath = '/login';
      console.log('【登录API】点击登录，准备发起请求');
      console.log('【登录API】请求完整路径:', httpAuth.defaults.baseURL + loginPath);
      console.log('【登录API】请求参数:', JSON.stringify({...payload, password: '******'}));
      
      // 添加请求拦截器，临时记录请求信息
      const interceptorId = httpAuth.interceptors.request.use(
        (config) => {
          console.log('【登录API】请求配置:', {
            url: config.url,
            method: config.method,
            baseURL: config.baseURL,
            headers: config.headers
          });
          return config;
        },
        (error) => {
          console.error('【登录API】请求拦截器错误:', error);
          return Promise.reject(error);
        }
      );
      
      try {
        // 首先尝试一个状态检查，确认API服务可用
        try {
          const statusCheck = await httpAuth.get('/login/status', {
            validateStatus: () => true,
            timeout: 5000
          });
          console.log('【登录API】状态检查响应:', statusCheck.status, statusCheck.data);
        } catch (statusError) {
          console.warn('【登录API】状态检查失败，但仍将继续尝试登录:', statusError);
        }
        
        // 修改配置，确保axios不会自动抛出错误，而是返回所有响应
        const response = await httpAuth.post<AuthResponse | ErrorResponse>(loginPath, payload, {
          validateStatus: (status) => true, // 接受所有状态码，不自动抛出错误
          timeout: 10000, // 10秒超时
          headers: {
            'Content-Type': 'application/json',
            'X-Login-Client': 'web'
          }
        });
        
        // 移除临时拦截器
        httpAuth.interceptors.request.eject(interceptorId);
        
        console.log('【登录API】收到响应，状态码:', response.status);
        
        // 检查状态码，手动处理错误
        if (response.status >= 400) {
          console.error('【登录API】请求失败:', response.status, response.data);
          const errorData = response.data as ErrorResponse;
          
          // 特别处理401错误（未授权）
          if (response.status === 401) {
            const error = new Error(errorData.message || '用户名或密码错误');
            (error as any).status = 401;
            (error as any).code = 'AUTH_FAILED';
            throw error;
          }
          
          // 特别处理403错误（禁止访问）
          if (response.status === 403) {
            const error = new Error(errorData.message || '账户已被锁定或禁用');
            (error as any).status = 403;
            (error as any).code = 'ACCOUNT_LOCKED';
            throw error;
          }
          
          // 创建详细的错误对象
          const error = new Error(errorData.message || '服务器错误');
          (error as any).status = response.status;
          (error as any).response = response;
          (error as any).details = errorData;
          
          // 对于500错误，提取更详细的错误信息
          if (response.status === 500 && errorData) {
            (error as any).serverStack = errorData.stack;
            (error as any).errorDetails = errorData.details;
            (error as any).errorTime = errorData.time;
            (error as any).errorCode = errorData.code;
            (error as any).errorName = errorData.name;
            
            // 在控制台记录详细错误信息
            console.error('【登录API】服务器错误详情:', {
              message: errorData.message,
              stack: errorData.stack,
              details: errorData.details,
              time: errorData.time,
              code: errorData.code,
              name: errorData.name
            });
            
            // 拼接错误信息以便显示给用户
            error.message = `服务器错误: ${errorData.message || '未知错误'} (代码: ${errorData.code || 'UNKNOWN'})`;
            if (errorData.details) {
              try {
                const parsedDetails = JSON.parse(errorData.details);
                if (parsedDetails.sqlMessage) {
                  error.message += `\n数据库错误: ${parsedDetails.sqlMessage}`;
                }
              } catch (e) {
                // 解析失败，使用原始详情
                if (typeof errorData.details === 'string' && errorData.details.length < 100) {
                  error.message += `\n详情: ${errorData.details}`;
                }
              }
            }
          }
          
          throw error;
        }
        
        console.log('【登录API】登录成功，响应状态:', response.status);
        
        // 确保返回的是AuthResponse类型
        const authResponse = response.data as AuthResponse;
        
        // 保存用户角色到本地存储
        if (authResponse && authResponse.user && authResponse.user.role) {
          const userRole = authResponse.user.role;
          // 确保角色值被正确传递给setUserRole函数
          setUserRole(userRole);
          console.log('【登录API】已设置用户角色:', userRole);
        } else {
          console.log('【登录API】未找到用户角色信息或角色为空');
          console.log('【登录API】user对象内容:', authResponse?.user ? JSON.stringify(authResponse.user, null, 2) : '未返回user对象');
        }
        
        return authResponse;
      } finally {
        // 确保在任何情况下都移除拦截器
        httpAuth.interceptors.request.eject(interceptorId);
      }
    } catch (error: any) {
      // 详细的错误处理和日志
      console.error('【登录API】登录过程失败:', error.message);
      
      // 网络错误特殊处理
      if (error.message && (
          error.message.includes('Network Error') || 
          error.message.includes('timeout') ||
          error.code === 'ECONNABORTED')) {
        console.error('【登录API】网络连接错误:', error);
        throw new Error('无法连接到服务器，请检查您的网络连接或稍后再试');
      }
      
      // 详细记录请求失败信息
      if (error.request) {
        console.error('【登录API】请求配置:', {
          url: error.config?.url,
          method: error.config?.method,
          baseURL: error.config?.baseURL,
          headers: error.config?.headers
        });
      }
      
      if (error.response && error.response.data) {
        console.error('【登录API】错误响应数据:', error.response.data);
        console.error('【登录API】错误响应状态:', error.response.status);
        
        if (error.response.data && error.response.data.error) {
          const apiError = new Error(error.response.data.error);
          // 添加额外的错误信息
          (apiError as any).status = error.response.status;
          (apiError as any).originalError = error;
          throw apiError;
        }
      }
      
      throw error;
    }
  },
  
  /**
   * 忘记密码请求
   * @param email 用户邮箱
   * @returns Promise<{ message: string }>
   */
  async forgotPassword(email: string): Promise<{ message: string }> {
    try {
      const response = await httpAuth.post('/api/auth/forgot-password', { email });
      return response.data;
    } catch (error: any) {
      console.error('忘记密码请求失败:', error);
      
      if (error.response && error.response.data && error.response.data.error) {
        throw new Error(error.response.data.error);
      }
      
      throw error;
    }
  },

  /**
   * 退出登录
   * @returns Promise<void>
   */
  async logout(): Promise<void> {
    try {
      await httpAuth.post('/api/login/logout');
      // 清除本地存储的角色信息
      clearPermission();
    } catch (error) {
      console.error('登出失败:', error);
      throw error;
    }
  }
};
