import axios, { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { ElMessage } from 'element-plus';
import { getAccessToken } from '@/features/login/utils/auth';



// 创建管理员专用的axios实例
const httpAdmin: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});



// 管理员请求拦截器 - 添加Token和权限检查
httpAdmin.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 防止URL中出现重复的/api前缀
    if (config.url && config.url.startsWith('/api/') && config.baseURL?.endsWith('/api')) {
      config.url = config.url.substring(4); // 移除开头的'/api'
    }
    
    const token = getAccessToken();
    
    if (token) {
      // 确保token格式正确
      const tokenValue = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
      config.headers.Authorization = tokenValue;
      // 添加管理员专用标记
      config.headers['X-Admin-Request'] = 'true';
    } else {
      console.error('【Admin HTTP】尝试管理员请求但无Token');
      return Promise.reject(new Error('未授权的管理员请求'));
    }
    
    return config;
  },
  (error) => {
    console.error('【Admin HTTP】请求拦截器错误:', error);
    return Promise.reject(error);
  }
);

// 管理员响应拦截器 - 处理权限错误
httpAdmin.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error) => {
    if (!error.response) {
      console.error('【Admin HTTP】网络错误，无响应:', error);
      ElMessage.error('网络错误，请检查您的网络连接');
      return Promise.reject(error);
    }
    
    const { status } = error.response;
    
    // 处理管理员相关错误
    if (status === 401) {
      ElMessage.error('未授权，请重新登录');
      setTimeout(() => {
        window.location.href = '/login';
      }, 1500);
    } else if (status === 403) {
      ElMessage.error('您没有管理员权限执行此操作');
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 1500);
    }
    
    return Promise.reject(error);
  }
);



export { httpAdmin };
export default httpAdmin; 