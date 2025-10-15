// 导入axios库及其类型定义，用于创建和配置HTTP客户端实例
// - axios: HTTP客户端库本身
// - AxiosInstance: HTTP客户端实例的类型接口
// - AxiosResponse: HTTP响应对象的类型接口
// - InternalAxiosRequestConfig: 请求配置的内部类型接口，用于拦截器
import axios, { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';

// 导入Element Plus的消息提示组件
// 用于在HTTP请求失败时向用户显示友好的错误通知
import { ElMessage } from 'element-plus';

// 移除导入，改为直接调用本地存储的函数
// 获取访问令牌函数，直接从localStorage获取
function getAccessToken(): string | null {
  return localStorage.getItem('auth_token');
}

// 获取API基础路径，确保直接指向后端服务
const apiBasePath = 'http://localhost:3001/api'; // 修改为正确的后端登录服务API路径

// 创建认证专用的axios实例
const httpAuth: AxiosInstance = axios.create({
  baseURL: apiBasePath,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 记录API配置
console.log('【Auth HTTP】初始化配置，baseURL:', httpAuth.defaults.baseURL);
console.log('【Auth HTTP】API路径已固定为:', apiBasePath);

// 认证请求拦截器 - 添加Token并处理URL
httpAuth.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    console.log(`【Auth HTTP】原始请求: ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
    
    // 确保登录请求的URL正确
    if (config.url === '/login') {
      // 修正登录路径为/auth/login
      config.url = '/auth/login';
      console.log('【Auth HTTP】登录请求URL修正为:', `${config.baseURL}${config.url}`);
    }
    
    console.log(`【Auth HTTP】最终请求URL: ${config.baseURL}${config.url}`);
    
    const token = getAccessToken();
    
    if (token) {
      // 确保token格式正确
      const tokenValue = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
      config.headers.Authorization = tokenValue;
      console.log('【Auth HTTP】添加认证头');
    } else {
      console.log('【Auth HTTP】请求无Authorization头');
    }
    
    return config;
  },
  (error) => {
    console.error('【Auth HTTP】请求拦截器错误:', error);
    return Promise.reject(error);
  }
);

// 添加调试功能，在开发环境下记录完整请求详情
const isDev = typeof process !== 'undefined' && process.env && process.env.NODE_ENV === 'development';
if (isDev) {
  httpAuth.interceptors.request.use(config => {
    console.group(`🚀 API请求 [${config.method?.toUpperCase()}] ${config.url}`);
    console.log('完整配置:', config);
    console.log('请求头:', config.headers);
    console.log('请求数据:', config.data);
    console.log('请求URL:', `${config.baseURL || ''}${config.url || ''}`);
    console.groupEnd();
    return config;
  });
}

// 认证响应拦截器 - 处理认证错误
httpAuth.interceptors.response.use(
  (response: AxiosResponse) => {
    console.log(`【Auth HTTP】请求成功: ${response.config.method?.toUpperCase()} ${response.config.url}, 状态: ${response.status}`);
    
    // 添加调试输出
    if (isDev) {
      console.group(`📥 API响应 [${response.status}] ${response.config.url}`);
      console.log('响应数据:', response.data);
      console.log('响应头:', response.headers);
      console.groupEnd();
    }
    
    return response;
  },
  (error) => {
    console.error('【Auth HTTP】请求失败:', error.message);
    if (error.response) {
      console.error(`【Auth HTTP】错误状态: ${error.response.status}, 数据:`, error.response.data);
      
      // 添加调试输出
      if (isDev) {
        console.group(`❌ API错误 [${error.response.status}] ${error.config?.url}`);
        console.log('错误信息:', error.message);
        console.log('响应数据:', error.response.data);
        console.log('请求配置:', error.config);
        console.groupEnd();
      }
    }
    
    if (!error.response) {
      console.error('【Auth HTTP】网络错误，无响应:', error);
      ElMessage.error('网络错误，请检查您的网络连接');
      return Promise.reject(error);
    }
    
    const { status } = error.response;
    
    // 处理认证相关错误
    if (status === 401) {
      // 401错误，重定向到登录页面
      ElMessage.error('未授权，请重新登录');
      // 使用相对路径避免循环依赖
      setTimeout(() => {
        window.location.href = '/login';
      }, 1500);
    } else if (status === 403) {
      ElMessage.error('您没有权限执行此操作');
    }
    
    return Promise.reject(error);
  }
);

export { httpAuth };

