import { http } from '@/features/login/api';
import { ElMessage } from 'element-plus';
import { ref } from 'vue';
import { setPartnerStatus } from '@/features/ptnMgt/utils/partner-state';
import { useUserStore } from '@/features/user/store/user-store';

// 不再创建新的axios实例，使用我们的http实例
// 该实例已经包含了Token刷新机制

export interface ApplicationFormData {
  apply_type: string;
  company_name?: string;
  contact_name: string;
  contact_phone: string;
  contact_email: string;
  reason?: string;
  wechat?: string;
  qq?: string;
  [key: string]: any;
}

export const usePartnerApplicationApi = () => {
  const loading = ref(false);
  const error = ref<string | null>(null);

  /**
   * 检查用户是否已经是合作伙伴
   */
  const checkIsPartner = async (): Promise<boolean> => {
    try {
      loading.value = true;
      error.value = null;
      
      console.log('=== 合作伙伴状态检查开始 ===');
      console.log('1. 发送检查合作伙伴状态请求');
      const response = await http.get('/partner/check-partner-status');
      
      console.log('2. 收到响应:', response);
      console.log('3. 响应状态码:', response.status);
      console.log('4. 响应头:', response.headers);
      console.log('5. 完整响应数据:', JSON.stringify(response.data, null, 2));
      
      // 检查响应格式问题
      console.log('6. 检查响应格式:');
      console.log('   - response.data是否存在:', !!response.data);
      console.log('   - response.data.data是否存在:', !!response.data?.data);
      console.log('   - data对象的所有键:', Object.keys(response.data?.data || {}));
      
      const data = response.data?.data || {};
      console.log('7. 关键字段检查:');
      console.log('   - isPartner:', data.isPartner, '(类型:', typeof data.isPartner, ')');
      console.log('   - is_partner:', data.is_partner, '(类型:', typeof data.is_partner, ')');
      console.log('   - partnerCode:', data.partnerCode, '(类型:', typeof data.partnerCode, ')');
      console.log('   - partner_code:', data.partner_code, '(类型:', typeof data.partner_code, ')');
      
      // 检查是否缺少关键字段
      if (!data.hasOwnProperty('isPartner') && !data.hasOwnProperty('is_partner')) {
        console.error('⚠️ 警告: 响应中缺少isPartner和is_partner字段!');
        console.error('⚠️ 服务器返回的数据格式不完整，可能导致合作伙伴状态检测失败');
      }
      
      // 处理特殊情况：后端返回的数据不完整
      if (!response.data.data || Object.keys(response.data.data).length === 0) {
        console.log('8. 警告：后端返回数据结构不完整，尝试从用户资料判断');
        
        // 尝试从用户profile中获取合作伙伴状态
        const userStore = useUserStore();
        if (userStore.profile) {
          console.log('9. 用户资料:', userStore.profile);
          
          // 检查用户profile中的合作伙伴标识
          if (userStore.profile.is_partner || 
              userStore.profile.isPartner || 
              userStore.profile.partner_code || 
              userStore.profile.partnerCode) {
            console.log('10. 从用户资料中发现合作伙伴标识');
            console.log('=== 合作伙伴状态检查结束：是合作伙伴 ===');
            return true;
          }
        }
        
        console.log('10. 用户资料中没有发现合作伙伴标识');
        console.log('=== 合作伙伴状态检查结束：不是合作伙伴 ===');
        return false;
      }
      
      // 如果后端只返回了partnerCode，但没有返回isPartner标志
      if (response.data.data && 
          (response.data.data.isPartner === undefined && response.data.data.is_partner === undefined) &&
          (response.data.data.partnerCode !== undefined || response.data.data.partner_code !== undefined)) {
        
        console.log('8. 后端仅返回partnerCode，尝试根据partnerCode判断合作伙伴状态');
        
        // 如果partnerCode不为null，说明是合作伙伴
        const isPartnerByCode = !!(response.data.data.partnerCode || response.data.data.partner_code);
        console.log('9. 根据partnerCode判断的合作伙伴状态:', isPartnerByCode);
        
        if (isPartnerByCode) {
          setPartnerStatus(true);
          console.log('=== 合作伙伴状态检查结束：是合作伙伴(通过partnerCode) ===');
          return true;
        }
      }
      
      // 修改判断逻辑，增加兼容性
      let isPartnerFlag = false;
      
      // 判断是否有partner_code或partnerCode，这些通常表示用户是合作伙伴
      if (response.data.data?.isPartner === true) {
        isPartnerFlag = true;
        console.log('8. 根据isPartner=true判定为合作伙伴');
      } else if (response.data.data?.is_partner === true || response.data.data?.is_partner === 1 || response.data.data?.is_partner === '1') {
        // 增加对is_partner字段的不同可能值的判断
        console.log('8. 根据is_partner判定为合作伙伴:', response.data.data?.is_partner);
        isPartnerFlag = true;
      } else if (response.data.data?.isActive === true) {
        console.log('8. 根据isActive=true判定为合作伙伴');
        isPartnerFlag = true;
      } else if (response.data.data?.partner_status === 'active') {
        console.log('8. 根据partner_status="active"判定为合作伙伴');
        isPartnerFlag = true;
      } else if (response.data.data?.partnerStatus === 'active') {
        console.log('8. 根据partnerStatus="active"判定为合作伙伴');
        isPartnerFlag = true;
      } else if (response.data.data?.partner_code || response.data.data?.partnerCode) {
        console.log('8. 根据partnerCode存在判定为合作伙伴');
        isPartnerFlag = true;
      } else {
        console.log('8. 经过所有条件判断，不是合作伙伴');
      }
      
      console.log('9. 最终确定的合作伙伴状态:', isPartnerFlag);
      
      // 如果是合作伙伴，设置标志
      if (isPartnerFlag) {
        console.log('10. 用户是合作伙伴，设置状态');
        setPartnerStatus(true);
      }
      
      console.log('=== 合作伙伴状态检查结束 ===');
      
      return isPartnerFlag;
    } catch (error) {
      console.error('❌ 合作伙伴状态检查失败:', error);
      // 失败时不中断流程，仅返回false并记录日志
      return false;
    } finally {
      loading.value = false;
    }
  };

  /**
   * 检查用户是否有正在进行的申请
   */
  const checkHasApplication = async (): Promise<boolean> => {
    try {
      loading.value = true;
      error.value = null;
      
      console.log('【合作伙伴API】发送检查申请状态请求');
      // 根据后端代码，正确的路径应该是 /partner/application/check
      const response = await http.get('/partner/application/check');
      
      console.log('【合作伙伴API】检查申请状态响应:', JSON.stringify(response.data, null, 2));
      
      if (response.data && response.data.success) {
        const hasApplication = response.data.data?.hasApplication === true;
        console.log('【合作伙伴API】用户是否有进行中申请:', hasApplication);
        return hasApplication;
      }
      return false;
    } catch (err: any) {
      // 检查是否为404错误，后端API可能尚未实现
      if (err.response && err.response.status === 404) {
        console.log('【合作伙伴API】检查申请状态API返回404，可能是后端尚未实现，将使用本地模拟数据');
        // 返回false，表示用户没有进行中的申请
        // 这样用户仍然可以继续申请流程
        return false;
      }
    
      // 其他错误处理
      console.error('【合作伙伴API】检查申请状态失败:', err);
      error.value = err.message || '检查申请状态失败';
      // 即使出错，我们也返回false，让用户可以继续申请
      return false;
    } finally {
      loading.value = false;
    }
  };

  /**
   * 提交合作伙伴申请
   */
  const submitApplication = async (formData: ApplicationFormData): Promise<boolean> => {
    try {
      loading.value = true;
      error.value = null;
      
      // 添加日志，记录发送的请求数据
      console.log('【合作伙伴申请】提交数据:', JSON.stringify(formData, null, 2));
      
      // 修改为与现有API格式一致的路径
      const response = await http.post('/partner/submit-application', formData);
      
      // 添加日志，记录响应结果
      console.log('【合作伙伴申请】响应结果:', JSON.stringify(response.data, null, 2));
      
      if (response.data && response.data.success) {
        ElMessage.success(response.data.message || '申请提交成功，请等待审核');
        
        // 如果API显示申请已经自动审批通过
        if (response.data.data?.status === 'approved' || 
            response.data.data?.auto_approved === true ||
            response.data.auto_approved === true) {
          console.log('【合作伙伴申请】检测到申请已自动审批通过，设置合作伙伴状态');
          setPartnerStatus(true);
        }
        
        return true;
      } else {
        error.value = response.data?.message || '申请提交失败';
        ElMessage.error(error.value || '申请提交失败');
        return false;
      }
    } catch (err: any) {
      // 增强错误日志记录
      console.error('【合作伙伴申请】提交失败', err);
      console.error('【合作伙伴申请】错误详情:', err.response?.data || err.message);
      
      error.value = err.message || '申请提交失败';
      ElMessage.error(error.value || '申请提交失败');
      return false;
    } finally {
      loading.value = false;
    }
  };

  return {
    loading,
    error,
    checkIsPartner,
    checkHasApplication,
    submitApplication
  }; 
}; 