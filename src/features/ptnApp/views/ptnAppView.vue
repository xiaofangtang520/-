<template>
  <div class="partner-application-view">
    <div class="page-header">
      <div class="header-content">
        <div class="back-button-container">
          <el-button class="back-button" text @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
          <h1>合作伙伴申请</h1>
        </div>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="6" animated />
    </div>
    
    <!-- API错误状态 -->
    <div v-else-if="apiError" class="error-container">
      <el-result
        icon="error"
        title="暂时无法获取数据"
        sub-title="后端服务暂时不可用，请稍后再试"
      >
        <template #extra>
          <el-button type="primary" @click="checkUserStatus">重新加载</el-button>
          <el-button @click="goBack">返回</el-button>
        </template>
      </el-result>
    </div>
    
    <!-- 已是合作伙伴，重定向到合作伙伴中心 -->
    <PartnerAlreadyInfo 
      v-else-if="isPartnerAlready" 
      @navigate="handleNavigate"
    />
    
    <!-- 有未完成的申请，重定向到申请状态页 -->
    <ExistingApplicationInfo 
      v-else-if="hasExistingApplication"
      @navigate="handleNavigate"
    />
    
    <!-- 提交成功状态 -->
    <SubmitSuccessInfo 
      v-else-if="submitSuccess"
      @navigate="handleNavigate"
      @back="goBack"
    />
    
    <!-- 申请表单 -->
    <el-card v-else class="form-card">
      <template #header>
        <div class="form-header">
          <div class="status-info-header">
            <div class="user-info">
              <span class="user-label">用户昵称:</span>
              <span class="user-name">{{ userStore.profile?.nickname || userStore.profile?.username || '未设置昵称' }}</span>
            </div>
            <div class="status-info">
              <span class="status-label">申请状态:</span>
              <span class="status-value">未申请</span>
            </div>
          </div>
        </div>
      </template>
      
      <PartnerApplicationForm
        ref="formRef"
        :submitting="submitting"
        :initial-data="formInitialData"
        @submit="handleFormSubmit"
        @cancel="handleCancel"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/features/user/store/user-store';
import { ArrowLeft } from '@element-plus/icons-vue';
import { usePartnerApplicationApi } from '../api/partnerApplicationApi';
import { isAuthenticated } from '@/features/login/utils/auth';
import { setPartnerStatus } from '@/features/partner-management/utils/partner-state';
import { http } from '@/features/login/api/http-base';

// 导入组件
import PartnerApplicationForm from '../components/PartnerApplicationForm.vue';
import PartnerAlreadyInfo from '../components/PartnerAlreadyInfo.vue';
import ExistingApplicationInfo from '../components/ExistingApplicationInfo.vue';
import SubmitSuccessInfo from '../components/SubmitSuccessInfo.vue';

// 路由和存储
const router = useRouter();
const userStore = useUserStore();
const partnerApi = usePartnerApplicationApi();

// 状态
const loading = ref(true);
const apiError = ref(false);
const isPartnerAlready = ref(false);
const hasExistingApplication = ref(false);
const submitting = ref(false);
const submitSuccess = ref(false);
const formRef = ref(null);

// 计算表单初始数据
const formInitialData = computed(() => ({
  apply_type: 'company',
  company_name: '',
  contact_name: userStore.profile?.username || '',
  contact_phone: userStore.profile?.phone || '',
  contact_email: userStore.profile?.email || '',
  reason: '',
  wechat: '',
  qq: ''
}));

// 返回上一页
const goBack = () => {
  router.back();
};

// 处理取消
const handleCancel = () => {
  goBack();
};

// 处理表单提交
const handleFormSubmit = async (formData: any) => {
  try {
    submitting.value = true;
    console.log('【申请页面】提交表单数据:', formData);
    
    const result = await partnerApi.submitApplication(formData);
    
    if (result) {
      // 显示成功消息但不跳转，改为显示成功页面
      ElMessage.success('申请提交成功，请等待审核');
      submitSuccess.value = true;
    }
  } catch (error) {
    console.error('【申请页面】提交失败:', error);
    ElMessage.error('申请提交失败，请稍后重试');
  } finally {
    submitting.value = false;
  }
};

// 处理导航
const handleNavigate = (path: string) => {
  console.log('【申请页面】导航到:', path);
  
  if (path === '/partner-management/applications') {
    // 设置合作伙伴状态
    setPartnerStatus(true);
  }
  
  router.push(path);
};

// 检查用户状态
const checkUserStatus = async () => {
  try {
    console.log('【用户状态检查】========= 开始 =========');
    loading.value = true;
    apiError.value = false;
    
    // 如果未认证，不再尝试调用API
    if (!isAuthenticated()) {
      console.log('【用户状态检查】用户未认证，跳过合作伙伴状态检查');
      apiError.value = true;
      loading.value = false;
      console.log('【用户状态检查】========= 结束：用户未认证 =========');
      return;
    }
    
    // 先查看用户资料
    console.log('【用户状态检查】当前用户资料详情:');
    console.log(JSON.stringify(userStore.profile, null, 2));
    console.log('【用户状态检查】用户字段检查:');
    console.log('- id:', userStore.profile?.id);
    console.log('- role:', userStore.profile?.role);
    console.log('- is_partner:', userStore.profile?.is_partner);
    console.log('- isPartner:', userStore.profile?.isPartner);
    console.log('- partner_code:', userStore.profile?.partner_code);
    console.log('- partnerCode:', userStore.profile?.partnerCode);
    
    // 1. 检查用户是否已是合作伙伴
    console.log('【用户状态检查】开始检查合作伙伴状态');
    const partnerStatus = await partnerApi.checkIsPartner();
    console.log('【用户状态检查】合作伙伴状态检查结果:', partnerStatus);
    
    if (partnerStatus) {
      // 用户已是合作伙伴，直接跳转到合作伙伴管理页面
      console.log('【用户状态检查】用户已是合作伙伴，自动跳转到合作伙伴管理页面');
      setPartnerStatus(true);
      router.push('/partner-management/applications');
      console.log('【用户状态检查】========= 结束：跳转到合作伙伴管理 =========');
      return;
    }
    
    // 检查用户store中是否有合作伙伴信息
    console.log('【用户状态检查】API检查未发现合作伙伴状态，再次检查本地用户资料');
    console.log('【用户状态检查】用户资料完整内容:');
    console.log(userStore.profile);
    
    if (userStore.profile?.partner_code || userStore.profile?.partnerCode || 
        userStore.profile?.is_partner || userStore.profile?.isPartner) {
      console.log('【用户状态检查】检测到用户profile含有合作伙伴信息:');
      console.log('- partner_code:', userStore.profile?.partner_code);
      console.log('- partnerCode:', userStore.profile?.partnerCode);
      console.log('- is_partner:', userStore.profile?.is_partner);
      console.log('- isPartner:', userStore.profile?.isPartner);
      console.log('【用户状态检查】判定为合作伙伴，自动跳转到合作伙伴管理页面');
      setPartnerStatus(true);
      router.push('/partner-management/applications');
      console.log('【用户状态检查】========= 结束：根据用户资料判定为合作伙伴 =========');
      return;
    }
    
    // 特殊情况处理: 手动检查API返回的partnerCode
    try {
      console.log('【用户状态检查】进行手动API检查');
      const response = await http.get('/partner/check-partner-status');
      console.log('【用户状态检查】手动API响应数据:', response.data);
      
      if (response.data && response.data.data) {
        console.log('【用户状态检查】数据字段检查:');
        const data = response.data.data;
        for (const key in data) {
          console.log(`- ${key}: ${data[key]} (${typeof data[key]})`);
        }
        
        const partnerCode = response.data.data.partnerCode || response.data.data.partner_code;
        console.log('【用户状态检查】检查API返回的partnerCode:', partnerCode);
        
        if (partnerCode) {
          console.log('【用户状态检查】发现API返回的partnerCode不为空，判定为合作伙伴');
          setPartnerStatus(true);
          router.push('/partner-management/applications');
          console.log('【用户状态检查】========= 结束：根据partnerCode判定为合作伙伴 =========');
          return;
        }
      }
    } catch (e) {
      const err = e as Error;
      console.error('【用户状态检查】手动检查失败:', err.message);
      // 错误不阻止后续流程
    }
    
    // 2. 只有不是合作伙伴的用户才需要检查申请状态
    console.log('【用户状态检查】开始检查是否有未完成申请');
    const applicationStatus = await partnerApi.checkHasApplication();
    console.log('【用户状态检查】申请状态检查结果:', applicationStatus);
    
    if (applicationStatus) {
      hasExistingApplication.value = true;
      console.log('【用户状态检查】========= 结束：有未完成申请 =========');
    } else {
      // 最后才设置loading为false，防止闪烁
      console.log('【用户状态检查】所有状态检查完成，进入申请表单阶段');
      console.log('【用户状态检查】========= 结束：进入申请表单 =========');
    }
    loading.value = false;
  } catch (e) {
    const err = e as Error;
    console.error('【用户状态检查】检查用户状态整体失败:', err.message);
    if (err.stack) {
      console.error(err.stack);
    }
    // 出错情况下仍然允许用户继续申请流程
    apiError.value = true;
    loading.value = false;
    console.log('【用户状态检查】========= 结束：出错 =========');
  }
};

// 初始化
onMounted(async () => {
  await userStore.loadUserProfile();
  await checkUserStatus();
});
</script>

<style lang="scss" scoped>
@import '../styles/partner-application.scss';
</style> 