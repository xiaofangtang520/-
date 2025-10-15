import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { getApplicationStatus, cancelApplication, PartnerApplicationStatus } from '../api';
import { ElMessage, ElMessageBox } from 'element-plus';


/**
 * 合作伙伴状态管理Store
 */
export const usePartnerStatusStore = defineStore('partnerStatus', () => {
  // 状态
  const applicationStatus = ref<PartnerApplicationStatus | null>(null);
  const loading = ref<boolean>(false);
  const error = ref<string | null>(null);

  // 计算属性
  const isPending = computed(() => applicationStatus.value?.status === 'pending');
  const isApproved = computed(() => applicationStatus.value?.status === 'approved');
  const isRejected = computed(() => applicationStatus.value?.status === 'rejected');
  const isCancelled = computed(() => applicationStatus.value?.status === 'cancelled');
  
  // 获取申请状态
  const fetchApplicationStatus = async () => {
    loading.value = true;
    error.value = null;
    
    try {
      const response = await getApplicationStatus();
      if (response.data.success) {
        applicationStatus.value = response.data.data || null;
      } else {
        if (response.data.code !== 'PARTNER_STATUS_NOT_FOUND') {
          error.value = response.data.message || '获取申请状态失败';
          ElMessage.error(error.value || '');
        }
      }
    } catch (err: any) {
      error.value = err.message || '获取申请状态时发生错误';
      ElMessage.error(error.value || '');
    } finally {
      loading.value = false;
    }
  };
  
  // 取消申请
  const cancelPartnerApplication = async (applicationId: number) => {
    // 确认对话框
    try {
      await ElMessageBox.confirm(
        '确定要取消此申请吗？此操作不可撤销。',
        '取消申请',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }
      );
      
      loading.value = true;
      error.value = null;
      
      const response = await cancelApplication(applicationId);
      
      if (response.data.success) {
        ElMessage.success('申请已成功取消');
        // 更新本地状态
        if (applicationStatus.value) {
          applicationStatus.value.status = 'cancelled';
          applicationStatus.value.updated_at = new Date().toISOString();
        }
      } else {
        error.value = response.data.message || '取消申请失败';
        ElMessage.error(error.value || '');
      }
    } catch (err: any) {
      if (err !== 'cancel') { // 不是用户取消确认框
        error.value = err.message || '取消申请时发生错误';
        ElMessage.error(error.value || '');
      }
    } finally {
      loading.value = false;
    }
  };
  
  return {
    // 状态
    applicationStatus,
    loading,
    error,
    
    // 计算属性
    isPending,
    isApproved,
    isRejected,
    isCancelled,
    
    // 方法
    fetchApplicationStatus,
    cancelPartnerApplication
  };
}); 