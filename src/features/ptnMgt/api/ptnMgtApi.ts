import { http } from '@/features/login/api/axios-config';

/**
 * 检查当前用户是否为合作伙伴
 * @returns 包含isPartner字段的响应
 */
export const checkPartnerStatus = async () => {
  console.log('【合作伙伴管理】开始检查合作伙伴状态');
  try {
    // 修正为正确的API路径
    const response = await http.get('/partner/check-partner-status');
    console.log('【合作伙伴管理】合作伙伴状态检查结果:', response.data);
    return response.data;
  } catch (error) {
    console.error('【合作伙伴管理】检查合作伙伴状态失败:', error);
    // 出错时返回一个默认响应，避免整个流程中断
    return { success: false, data: { isPartner: false }, error: error };
  }
};

// 应用相关接口定义
export interface Application {
  id: string;
  name: string;
  appId: string;
  appType: 'website' | 'mobile' | 'miniprogram';
  createdAt: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  description?: string;
  logoUrl?: string;
}

export interface ApplicationDetail extends Application {
  redirectUrl?: string;
  domain?: string;
  packageName?: string;
  bundleId?: string;
  rejectReason?: string;
}

export interface CreateApplicationData {
  name: string;
  description: string;
  appType: 'website' | 'mobile' | 'miniprogram';
  redirectUrl?: string;
  logoUrl?: string;
  domain?: string;
  packageName?: string;
  bundleId?: string;
}

export interface ApplicationQueryParams {
  page?: number;
  limit?: number;
  type?: 'website' | 'mobile' | 'miniprogram';
} 