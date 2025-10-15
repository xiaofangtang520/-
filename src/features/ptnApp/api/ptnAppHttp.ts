import axios, { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { ElMessage } from 'element-plus';
import { getAccessToken } from '@/features/login/utils/loginAuth';



// 创建合作伙伴申请专用的axios实例
const httpPartner: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});



// 合作伙伴请求拦截器 - 添加Token
httpPartner.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 修正API路径
    if (config.url) {
      // 确保合作伙伴API请求始终使用/api/partnerapp前缀
      if (!config.url.startsWith('/api/partnerapp') && !config.url.startsWith('/partnerapp')) {
        config.url = `/partnerapp${config.url.startsWith('/') ? config.url : '/' + config.url}`;
      }
    }
    
    const token = getAccessToken();
    
    if (token) {
      // 确保token格式正确
      const tokenValue = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
      config.headers.Authorization = tokenValue;
    }
    
    return config;
  },
  (error) => {
    console.error('【Partner HTTP】请求拦截器错误:', error);
    return Promise.reject(error);
  }
);

// 合作伙伴响应拦截器
httpPartner.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error) => {
    if (!error.response) {
      console.error('【Partner HTTP】网络错误，无响应');
      ElMessage.error('网络错误，请检查您的网络连接');
      return Promise.reject(error);
    }
    
    const { status } = error.response;
    
    // 合作伙伴特定错误处理
    if (status === 400 && error.response.data && error.response.data.code === 'INVALID_PARTNER') {
      ElMessage.error('无效的合作伙伴申请信息');
    }
    
    return Promise.reject(error);
  }
);



export { httpPartner };
export default httpPartner; 