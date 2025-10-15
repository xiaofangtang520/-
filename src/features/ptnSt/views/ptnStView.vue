<template>
  <div class="partner-status-container">
    <div class="page-header">
      <div class="header-content">
        <div class="back-button-container">
          <el-button class="back-button" text @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
          <h1>申请状态</h1>
        </div>
      </div>
    </div>
    
    <div class="partner-status-content">
      <el-card v-if="loading" class="loading-card">
        <div class="loading-content">
          <el-skeleton animated :rows="3" />
        </div>
      </el-card>
      
      <!-- API错误 -->
      <el-result 
        v-else-if="apiError" 
        icon="error"
        title="加载失败"
        sub-title="获取申请状态信息失败，请稍后再试"
      >
        <template #extra>
          <el-button type="primary" @click="checkApplicationStatus">重新加载</el-button>
          <el-button @click="goBack">返回</el-button>
        </template>
      </el-result>
      
      <!-- 申请通过 -->
      <div v-else-if="applicationStatus === 'approved'" class="status-approved">
        <el-result
          icon="success"
          title="申请已通过"
          sub-title="恭喜！您的合作伙伴申请已审核通过"
        >
          <template #extra>
            <el-button type="primary" @click="goToPartnerCenter">进入合作伙伴中心</el-button>
          </template>
        </el-result>
      </div>
      
      <!-- 申请待审核 -->
      <div v-else-if="applicationStatus === 'pending'" class="status-pending">
        <div class="status-header">
          <el-result
            icon="info"
            title="申请审核中"
            sub-title="您的申请已提交，正在审核中，请耐心等待"
          >
          </el-result>
        </div>
        
        <el-card class="status-timeline-card">
          <div class="status-timeline">
            <el-steps direction="vertical" :active="1">
              <el-step title="提交申请" :description="formatDate(applicationInfo.created_at)" :icon="Document" :status="'success'" />
              <el-step title="审核中" description="工作人员正在审核您的资料" :icon="Loading" />
              <el-step title="审核完成" description="您将收到审核结果通知" :icon="Finished" />
            </el-steps>
          </div>
          
          <div class="status-details">
            <el-descriptions :column="1" border>
              <el-descriptions-item label="申请ID">{{ applicationInfo.id }}</el-descriptions-item>
              <el-descriptions-item label="申请类型">{{ formatApplyType(applicationInfo.apply_type) }}</el-descriptions-item>
              <el-descriptions-item label="预计完成时间">{{ getEstimatedCompletionTime(applicationInfo.created_at) }}</el-descriptions-item>
            </el-descriptions>
          </div>
        </el-card>
      </div>
      
      <!-- 申请被拒绝 -->
      <div v-else-if="applicationStatus === 'rejected'" class="status-rejected">
        <div class="status-header">
          <el-result
            icon="error"
            title="申请未通过审核"
            sub-title="很遗憾，您的申请未通过审核，您可以查看原因并重新提交"
          >
          </el-result>
        </div>
        
        <el-card class="reject-reason-card">
          <div class="reject-reason">
            <el-alert
              type="error"
              :closable="false"
              show-icon
            >
              <template #title>
                <div class="reject-reason-title">未通过原因</div>
              </template>
              <template #default>
                <div class="reject-reason-content">
                  {{ applicationInfo.reject_reason || '您提交的材料不符合要求，请修改后重新提交。' }}
                </div>
              </template>
            </el-alert>
          </div>
          
          <div class="status-details">
            <el-descriptions :column="1" border>
              <el-descriptions-item label="申请ID">{{ applicationInfo.id }}</el-descriptions-item>
              <el-descriptions-item label="申请时间">{{ formatDate(applicationInfo.created_at) }}</el-descriptions-item>
              <el-descriptions-item label="驳回时间">{{ formatDate(applicationInfo.updated_at) }}</el-descriptions-item>
              <el-descriptions-item label="申请类型">{{ formatApplyType(applicationInfo.apply_type) }}</el-descriptions-item>
            </el-descriptions>
          </div>
          
          <div class="action-buttons">
            <el-button type="primary" @click="reapplyPartnership">
              <el-icon class="icon-left"><RefreshRight /></el-icon>重新申请
            </el-button>
            <el-button @click="contactSupport">
              <el-icon class="icon-left"><Service /></el-icon>联系客服
            </el-button>
          </div>
        </el-card>
      </div>
      
      <!-- 未找到申请信息 -->
      <div v-else class="status-no-application">
        <el-empty 
          description="暂无申请信息"
          :image-size="200"
        >
          <template #extra>
            <el-button type="primary" @click="goToApplication">立即申请</el-button>
          </template>
        </el-empty>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { 
  Document, 
  Loading, 
  Finished, 
  RefreshRight, 
  Service,
  ArrowLeft
} from '@element-plus/icons-vue';
import { useUserStore } from '@/features/user/store/user-store';
import { usePartnerStatusApi } from '../api/partnerStatusApi';

// 路由
const router = useRouter();
const userStore = useUserStore();
const partnerStatusApi = usePartnerStatusApi();

// 状态
const loading = ref(true);
const apiError = ref(false);
const applicationInfo = ref<any>({});
const applicationStatus = ref('');

// 用户信息
const userProfile = computed(() => userStore.profile || {});

// 返回上一页
const goBack = () => {
  router.back();
};

// 格式化日期
const formatDate = (date: string | Date | null | undefined) => {
  if (!date) return '-';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '-';
  
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(d);
};

// 格式化申请类型
const formatApplyType = (type: string) => {
  const typeMap: Record<string, string> = {
    'company': '企业申请',
    'individual': '个人申请'
  };
  return typeMap[type] || '标准申请';
};

// 预计完成时间 (申请创建时间 + 3个工作日)
const getEstimatedCompletionTime = (createdDate: string | Date | null | undefined) => {
  if (!createdDate) return '-';
  
  const date = new Date(createdDate);
  if (isNaN(date.getTime())) return '-';
  
  // 添加3个工作日
  // 简单实现，未考虑节假日
  let daysToAdd = 3;
  const estimatedDate = new Date(date);
  
  while (daysToAdd > 0) {
    estimatedDate.setDate(estimatedDate.getDate() + 1);
    // 跳过周末
    if (estimatedDate.getDay() !== 0 && estimatedDate.getDay() !== 6) {
      daysToAdd--;
    }
  }
  
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(estimatedDate);
};

// 进入合作伙伴中心
const goToPartnerCenter = () => {
  // 设置合作伙伴状态为true
  localStorage.setItem('isPartner', 'true');
  router.push('/partner');
};

// 转到申请页面
const goToApplication = () => {
  console.log('【状态页面】跳转到合作伙伴申请页面');
  router.push('/partner/apply').catch(err => {
    console.error('【状态页面】路由跳转失败:', err);
    ElMessage.error('页面跳转失败，请稍后再试');
  });
};

// 重新申请
const reapplyPartnership = () => {
  console.log('【状态页面】重新申请合作伙伴');
  router.push('/partner/apply').catch(err => {
    console.error('【状态页面】路由跳转失败:', err);
    ElMessage.error('页面跳转失败，请稍后再试');
  });
};

// 联系客服
const contactSupport = () => {
  ElMessageBox.alert(
    '您可以通过以下方式联系我们的客服团队：<br>电话：400-123-4567<br>邮箱：support@example.com<br>工作时间：周一至周五 9:00-18:00',
    '联系客服',
    {
      dangerouslyUseHTMLString: true,
      confirmButtonText: '确定'
    }
  );
};

// 检查申请状态
const checkApplicationStatus = async () => {
  try {
    console.log('【状态页面】开始检查申请状态');
    loading.value = true;
    apiError.value = false;
    
    const status = await partnerStatusApi.getApplicationStatus();
    console.log('【状态页面】获取到的状态信息:', status);
    
    if (status) {
      applicationStatus.value = status.status || '';
      applicationInfo.value = status;
      console.log('【状态页面】设置状态为:', applicationStatus.value);
      
      // 如果状态为已通过，设置合作伙伴状态
      if (status.status === 'approved') {
        console.log('【状态页面】申请已通过，设置合作伙伴状态');
        localStorage.setItem('isPartner', 'true');
      }
    } else {
      applicationStatus.value = 'none';
      console.log('【状态页面】未获取到状态信息，设置为none');
    }
  } catch (error) {
    console.error('【状态页面】获取申请状态失败:', error);
    apiError.value = true;
  } finally {
    loading.value = false;
  }
};

// 初始化
onMounted(async () => {
  await userStore.loadUserProfile();
  await checkApplicationStatus();
});
</script>

<style lang="scss" scoped>
@use '../styles/partner-status.scss';
</style> 