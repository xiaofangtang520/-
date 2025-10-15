import axios, { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { ElMessage } from 'element-plus';
// 移除全局导入，改为相对路径导入
// import { login } from '@/features';

// 确定API基础路径 - 不再依赖Vite环境变量
const getBaseUrl = () => {
  // 直接设置基础URL
  const API_BASE = '/api';
  
  // 备选方案：检查运行环境的URL
  if (typeof window !== 'undefined') {
    return window.location.origin + API_BASE;
  }
  
  // 默认值
  return API_BASE;
};

// 创建基础axios实例
const httpBase: AxiosInstance = axios.create({
  baseURL: getBaseUrl(),
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

console.log('【Login HTTP】创建HTTP客户端，baseURL:', httpBase.defaults.baseURL);

// 基础请求拦截器 - 处理URL
httpBase.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    console.log(`【Login HTTP】发起请求: ${config.method?.toUpperCase()} ${config.url}`);
    
    // 防止URL中出现重复的/api前缀
    if (config.url && config.url.startsWith('/api/') && config.baseURL?.endsWith('/api')) {
      config.url = config.url.substring(4); // 移除开头的'/api'
      console.log('【Login HTTP】移除重复的/api前缀，调整后URL:', config.url);
    }
    
    // 添加授权头 - 从localStorage直接获取，不依赖其他模块
    const token = localStorage.getItem('auth_token');
    if (token) {
      // 确保token格式正确
      const tokenValue = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
      config.headers.Authorization = tokenValue;
      console.log('【Login HTTP】添加认证头');
    } else {
      console.log('【Login HTTP】请求无Authorization头');
    }
    
    return config;
  },
  (error) => {
    console.error('【Login HTTP】请求拦截器错误:', error);
    return Promise.reject(error);
  }
);

// 基础响应拦截器 - 简单错误处理
httpBase.interceptors.response.use(
  (response: AxiosResponse) => {
    console.log(`【Login HTTP】请求成功: ${response.config.url}`);
    return response;
  },
  (error) => {
    if (!error.response) {
      console.error('【Login HTTP】网络错误，无响应:', error);
      ElMessage.error('网络错误，请检查您的网络连接');
      return Promise.reject(error);
    }
    
    const { status, config } = error.response;
    console.error(`【Login HTTP】请求错误: ${config.method?.toUpperCase()} ${config.url}, 状态码: ${status}`);
    console.error('【Login HTTP】错误详情:', error.response.data);
    
    // 简单错误处理
    if (error.response.data && error.response.data.message) {
      ElMessage.error(error.response.data.message);
    } else {
      switch (status) {
        case 400:
          ElMessage.error('请求参数错误');
          break;
        case 404:
          ElMessage.error('请求的资源不存在');
          break;
        case 500:
          ElMessage.error('服务器内部错误');
          break;
        default:
          ElMessage.error(`请求失败(${status})`);
      }
    }
    
    return Promise.reject(error);
  }
);

/**
 * 获取访问令牌 - 不依赖其他模块实现
 */
export function getAccessToken(): string | null {
  return localStorage.getItem('auth_token');
}

/**
 * 设置访问令牌 - 不依赖其他模块实现
 */
export function setAccessToken(token: string): void {
  localStorage.setItem('auth_token', token);
}

/**
 * 清除访问令牌 - 不依赖其他模块实现
 */
export function clearAccessToken(): void {
  localStorage.removeItem('auth_token');
}

// 兼容性导出
const http = httpBase;

export { httpBase, http }; 