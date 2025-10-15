// 兼容性文件 - 为了保持对视图组件的兼容
import { ApplicationQueryParams, CreateApplicationData, Application } from './managementApi';
import { http } from '@/features/login/api/axios-config';

// 导出接口以便其他文件使用
export type { Application, ApplicationQueryParams, CreateApplicationData };

/**
 * 获取应用列表 - 使用真实API数据
 * @param params 查询参数
 */
export const fetchApplications = async (params?: ApplicationQueryParams) => {
  console.log('【应用API】获取应用列表，查询参数:', params);
  try {
    // 构建查询参数
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.type) queryParams.append('type', params.type);
    
    // 调用真实API
    const queryString = queryParams.toString();
    const url = `/api/partner/applications${queryString ? `?${queryString}` : ''}`;
    console.log(`【应用API】发送GET请求到: ${url}`);
    
    const response = await http.get(url);
    console.log(`【应用API】应用列表API响应状态: ${response.status}`);
    console.log(`【应用API】应用列表API响应数据:`, response.data);
    console.log(`【应用API】应用列表数据长度:`, response.data?.data?.length || 0);
    
    return response.data;
  } catch (error: any) {
    console.error('【应用API】获取应用列表失败:', error);
    if (error.response) {
      console.error('【应用API】错误响应状态:', error.response.status);
      console.error('【应用API】错误响应数据:', error.response.data);
    }
    return {
      success: false,
      error: '获取应用列表失败'
    };
  }
};

/**
 * 创建应用 - 使用真实API数据
 * @param data 应用数据
 */
export const createApplication = async (data: CreateApplicationData) => {
  console.log('【应用API】创建应用请求已发送', data);
  try {
    // 调用真实API
    const response = await http.post('/api/partner/applications', data);
    return response.data;
  } catch (error: any) {
    console.error('【应用API】创建应用失败:', error);
    return {
      success: false,
      error: '创建应用失败'
    };
  }
};

/**
 * 获取应用详情
 * @param id 应用ID
 */
export const getApplicationDetail = async (id: string) => {
  console.log(`【应用API】获取应用详情, ID: ${id}`);
  try {
    const response = await http.get(`/api/partner/applications/${id}`);
    return response.data;
  } catch (error: any) {
    console.error('【应用API】获取应用详情失败:', error);
    return {
      success: false,
      error: '获取应用详情失败'
    };
  }
};

/**
 * 更新应用
 * @param id 应用ID
 * @param data 更新的数据
 */
export const updateApplication = async (id: string, data: Partial<CreateApplicationData>) => {
  console.log(`【应用API】更新应用, ID: ${id}`, data);
  try {
    const response = await http.put(`/api/partner/applications/${id}`, data);
    return response.data;
  } catch (error: any) {
    console.error('【应用API】更新应用失败:', error);
    return {
      success: false,
      error: '更新应用失败'
    };
  }
};

/**
 * 删除应用
 * @param id 应用ID
 */
export const deleteApplication = async (id: string) => {
  console.log(`【应用API】删除应用, ID: ${id}`);
  try {
    const response = await http.delete(`/api/partner/applications/${id}`);
    return response.data;
  } catch (error: any) {
    console.error('【应用API】删除应用失败:', error);
    return {
      success: false,
      error: '删除应用失败'
    };
  }
}; 