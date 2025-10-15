import axios from 'axios';
import type { AxiosResponse } from 'axios';
import ptnStApi from './ptnStApi';

// 创建axios实例
const http = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 添加请求拦截器，确保正确设置认证Token
http.interceptors.request.use(config => {
  // 获取token，优先使用accessToken，其次是普通token
  const accessToken = localStorage.getItem('accessToken');
  const token = localStorage.getItem('token');
  
  // 确保token格式正确
  if (accessToken) {
    const tokenValue = accessToken.startsWith('Bearer ') ? accessToken : `Bearer ${accessToken}`;
    config.headers.Authorization = tokenValue;
    console.log('使用accessToken进行认证');
  } else if (token) {
    const tokenValue = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
    config.headers.Authorization = tokenValue;
    console.log('使用token进行认证');
  } else {
    console.log('未找到认证token');
  }
  
  return config;
}, error => {
  console.error('请求配置错误:', error);
  return Promise.reject(error);
});

// 响应拦截器处理常见错误
http.interceptors.response.use(
  response => response,
  error => {
    if (error.response) {
      const { status } = error.response;
      
      // 处理特定的401错误
      if (status === 401) {
        console.error('认证失败，可能需要重新登录');
        // 可以添加重定向到登录页的逻辑
      }
    } else if (error.request) {
      console.error('未收到响应:', error.request);
    } else {
      console.error('请求设置错误:', error.message);
    }
    
    return Promise.reject(error);
  }
);

/**
 * 合作伙伴申请状态响应接口
 */
export interface PartnerApplicationStatus {
  id: number;
  user_id: number;
  apply_type: string;
  company_name: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  reject_reason: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * API响应接口
 */
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  code?: string;
}

/**
 * 获取当前用户的合作伙伴申请状态
 * 
 * @returns {Promise<AxiosResponse<ApiResponse<PartnerApplicationStatus>>>} 申请状态信息
 */
export const getApplicationStatus = (): Promise<AxiosResponse<ApiResponse<PartnerApplicationStatus>>> => {
  console.log('发起获取申请状态请求');
  return http.get('/partner-status/status');
};

/**
 * 取消合作伙伴申请
 * 
 * @param {number} applicationId - 申请ID
 * @returns {Promise<AxiosResponse<ApiResponse<void>>>} 操作结果
 */
export const cancelApplication = (applicationId: number): Promise<AxiosResponse<ApiResponse<void>>> => {
  console.log(`发起取消申请请求: ID=${applicationId}`);
  return http.post(`/partner-status/${applicationId}/cancel`);
};

export {
  ptnStApi
};

export default ptnStApi; 