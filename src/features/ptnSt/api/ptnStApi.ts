import { http } from '@/features/login/api/axios-config';
import { ElMessage } from 'element-plus';
import { ref } from 'vue';

// 不再创建新的axios实例，使用我们的http实例
// 该实例已经包含了Token刷新机制

export interface ApplicationStatus {
  id?: number;
  user_id?: number;
  apply_type?: string;
  company_name?: string;
  contact_name?: string;
  contact_phone?: string;
  contact_email?: string;
  reason?: string;
  status?: string;
  reject_reason?: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: any;
}

// 添加简单的合作伙伴检查函数
/**
 * 检查当前用户是否为合作伙伴
 * 调用单独的简化接口，只返回布尔值
 */
export const checkIsPartner = async (): Promise<boolean> => {
  try {
    console.log('【合作伙伴检查】开始检查用户是否为合作伙伴');
    // 直接调用专门的合作伙伴检查接口
    const response = await http.get('/partner-status/is-partner');
    console.log('【合作伙伴检查】响应:', response.data);
    
    // 新接口直接返回 {isPartner: true/false}
    if (response.data && response.data.isPartner !== undefined) {
      localStorage.setItem('isPartner', response.data.isPartner ? 'true' : 'false');
      return Boolean(response.data.isPartner);
    }
    
    return false;
  } catch (err) {
    console.error('【合作伙伴检查】检查失败:', err);
    return false;
  }
};

export const usePartnerStatusApi = () => {
  const applicationInfo = ref<ApplicationStatus | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  /**
   * 获取合作伙伴申请状态
   */
  const getApplicationStatus = async (): Promise<ApplicationStatus | null> => {
    try {
      console.log('【状态页面】开始获取申请状态');
      loading.value = true;
      error.value = null;
      
      const response = await http.get('/partner/application/status');
      
      console.log('【状态页面】申请状态响应:', response.data);
      
      if (response.data && response.data.success) {
        // 后端可能返回data或applicationInfo字段，需要兼容处理
        const appInfo = response.data.data || response.data.applicationInfo;
        applicationInfo.value = appInfo;
        
        // 如果状态为已通过，立即设置合作伙伴状态
        if (appInfo && appInfo.status === 'approved') {
          console.log('【状态页面API】检测到已通过状态，设置合作伙伴标志');
          localStorage.setItem('isPartner', 'true');
          console.log('【状态页面API】已设置isPartner=', localStorage.getItem('isPartner'));
        }
        
        return appInfo;
      } else {
        error.value = response.data?.message || '获取申请状态失败';
        if (response.data?.code !== 'NOT_FOUND') {
          // 如果不是"未找到申请"的错误，才显示错误消息
          ElMessage.error(error.value || '获取申请状态失败');
        }
        return null;
      }
    } catch (err: any) {
      console.error('【状态页面】获取申请状态失败:', err);
      console.error('【状态页面】错误详情:', err.response?.data || err.message);
      
      error.value = err.message || '获取申请状态失败';
      ElMessage.error(error.value || '获取申请状态失败');
      return null;
    } finally {
      loading.value = false;
    }
  };

  /**
   * 取消申请
   */
  const cancelApplication = async (applicationId: number): Promise<boolean> => {
    try {
      loading.value = true;
      error.value = null;
      
      const response = await http.post(`/partner-status/${applicationId}/cancel`);
      
      if (response.data && response.data.success) {
        ElMessage.success('申请已取消');
        applicationInfo.value = null;
        return true;
      } else {
        error.value = response.data?.message || '取消申请失败';
        ElMessage.error(error.value || '取消申请失败');
        return false;
      }
    } catch (err: any) {
      error.value = err.message || '取消申请失败';
      ElMessage.error(error.value || '取消申请失败');
      return false;
    } finally {
      loading.value = false;
    }
  };

  return {
    applicationInfo,
    loading,
    error,
    getApplicationStatus,
    cancelApplication,
    isPartner: checkIsPartner // 也在hook中导出检查函数
  };
}; 