import axios, { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { ElMessage } from 'element-plus';
import { getAccessToken } from '@/features/login/utils/auth';



// 创建管理员模块专用axios实例
const httpAdmin: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});



// 请求拦截器 - 添加管理员认证信息
httpAdmin.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 防止URL中出现重复的/api前缀
    if (config.url && config.url.startsWith('/api/') && config.baseURL?.endsWith('/api')) {
      config.url = config.url.substring(4); // 移除开头的'/api'
      console.log(`【Admin HTTP】检测到重复的/api前缀，修正URL为: ${config.url}`);
    }
    

    
    const token = getAccessToken();
    
    if (token) {
      // 确保token格式正确
      const tokenValue = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
      config.headers.Authorization = tokenValue;
      
    } else {
      console.log('【Admin HTTP】请求无Authorization头');
      // 管理员API需要授权，如果没有token应该阻止请求
      throw new Error('未授权访问管理员API');
    }
    
    return config;
  },
  (error) => {
    console.error('【Admin HTTP】请求拦截器错误:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器 - 处理管理员响应和错误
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
    
    const { status, config } = error.response;
    console.error(`【Admin HTTP】请求错误: ${config.method?.toUpperCase()} ${config.url}, 状态码: ${status}`);
    console.error('【Admin HTTP】错误详情:', error.response.data);
    
    // 如果是权限问题，显示专门的错误消息
    if (status === 403) {
      ElMessage.error('您没有足够的权限执行此管理员操作');
      return Promise.reject(error);
    }
    
    // 处理常见错误
    if (error.response.data && error.response.data.message) {
      console.log(`【Admin HTTP】显示服务器返回的错误消息: ${error.response.data.message}`);
      ElMessage.error(error.response.data.message);
    } else {
      switch (status) {
        case 400:
          console.log('【Admin HTTP】400错误: 请求参数错误');
          ElMessage.error('请求参数错误');
          break;
        case 401:
          console.log('【Admin HTTP】401错误: 未授权');
          ElMessage.error('未授权的管理员操作，请重新登录');
          // 管理员未授权应该返回到登录页面
          window.location.href = '/login?redirect=/admin/dashboard';
          break;
        case 404:
          console.log('【Admin HTTP】404错误: 资源不存在');
          ElMessage.error('请求的资源不存在');
          break;
        case 500:
          console.log('【Admin HTTP】500错误: 服务器内部错误');
          ElMessage.error('服务器内部错误');
          break;
        default:
          console.log(`【Admin HTTP】${status}错误: 请求失败`);
          ElMessage.error(`请求失败(${status})`);
      }
    }
    
    return Promise.reject(error);
  }
);



export { httpAdmin };
export default httpAdmin; 