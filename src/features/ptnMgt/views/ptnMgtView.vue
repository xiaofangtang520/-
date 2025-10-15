<template>
  <div class="app-management-container">
    <!-- 标题和返回按钮 -->
    <AppHeader title="应用管理" />

    <!-- 添加调试信息 -->
    <div v-if="debug" class="debug-info">
      <p><strong>调试信息:</strong></p>
      <p>是否加载中: {{ loading }}</p>
      <p>是否有API错误: {{ apiError }}</p>
      <p>应用列表长度: {{ applications.length }}</p>
      <p>过滤后应用列表长度: {{ filteredApplications.length }}</p>
      <p>当前标签页: {{ activeTab }}</p>
    </div>

    <!-- 合作伙伴信息 -->
    <PartnerInfo
      :partner-info="partnerStore.partnerInfo"
      @create="showCreateDialog"
    />

    <div class="content">
      <div class="tab-header">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="网站应用" name="website"></el-tab-pane>
          <el-tab-pane label="移动应用" name="mobile"></el-tab-pane>
          <el-tab-pane label="小程序" name="miniprogram"></el-tab-pane>
        </el-tabs>
      </div>

      <!-- 应用列表组件 -->
      <AppList
        :applications="filteredApplications"
        :loading="loading"
        :api-error="apiError"
        @refresh="refreshPage"
        @create="showCreateDialog"
        @go-to-apply="goToPartnerApply"
      />
    </div>

    <!-- 创建应用对话框 -->
    <AppCreateDialog
      v-model:visible="createDialogVisible"
      :active-tab="activeTab"
      @submit="handleCreateSubmit"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { useRouter } from 'vue-router';
import { usePartnerStore } from '../store/partner-store';
import { Application } from '../api/managementApi';

// 导入拆分的组件
import AppHeader from '../components/AppHeader.vue';
import PartnerInfo from '../components/PartnerInfo.vue';
import AppList from '../components/AppList.vue';
import AppCreateDialog from '../components/AppCreateDialog.vue';

console.log('【应用管理组件】组件定义开始执行');

// 获取路由器
const router = useRouter();

// 调试模式标志
const debug = ref(false);

// 启用模拟数据模式 - 适用于开发阶段
const useMockData = ref(false);

// 刷新页面
const refreshPage = () => {
  console.log('【应用管理组件】刷新页面');
  window.location.reload();
};

// 导入合作伙伴状态管理
const partnerStore = usePartnerStore();

// 应用列表
const applications = ref<Application[]>([]);
const loading = ref(true);
const apiError = ref(false);

// 标签页
const activeTab = ref('website');

// 监听标签页变化
watch(activeTab, (newValue) => {
  console.log(`【应用管理组件】标签页切换为: ${newValue}`);
  console.log(`【应用管理组件】当前应用列表数据:`, applications.value);
  console.log(`【应用管理组件】过滤后的应用列表:`, filteredApplications.value);
});

// 创建应用对话框
const createDialogVisible = ref(false);

// 过滤显示的应用列表
const filteredApplications = computed(() => {
  const filtered = applications.value.filter(app => app.appType === activeTab.value);
  console.log(`【应用管理组件】计算属性filteredApplications被调用，当前标签页: ${activeTab.value}`);
  console.log(`【应用管理组件】过滤前应用数量: ${applications.value.length}, 过滤后: ${filtered.length}`);
  return filtered;
});

// 加载应用列表
const loadApplications = async () => {
  console.log('【应用管理组件】loadApplications方法被调用');
  loading.value = true;
  apiError.value = false;
  
  try {
    // 使用store加载应用
    await partnerStore.loadApplications(activeTab.value as any);
    applications.value = partnerStore.applications;
    console.log('【应用管理组件】应用列表数据设置成功，长度:', applications.value.length);
  } catch (error) {
    console.error('【应用管理组件】加载应用列表失败:', error);
    apiError.value = true;
    
    // 显示适当的错误信息
    ElMessage.error('加载应用数据失败，请稍后重试');
  } finally {
    console.log('【应用管理组件】loadApplications方法完成');
    loading.value = false;
  }
};

// 显示创建应用对话框
const showCreateDialog = () => {
  console.log('【应用管理组件】showCreateDialog方法被调用');
  createDialogVisible.value = true;
};

// 处理创建应用提交
const handleCreateSubmit = async (formData: any) => {
  console.log('【应用管理组件】handleCreateSubmit方法被调用', formData);
  
  try {
    console.log('【应用管理组件】开始创建应用:', formData);
    
    // 使用partnerStore创建应用
    const result = await partnerStore.createNewApplication(formData);
    
    if (result) {
      console.log('【应用管理组件】应用创建成功，结果:', result);
      createDialogVisible.value = false;
      ElMessage.success('应用创建成功');
      
      // 重新加载应用列表
      await loadApplications();
    } else {
      ElMessage.error('创建应用失败，请检查表单并重试');
    }
  } catch (error) {
    console.error('【应用管理组件】创建应用失败:', error);
    ElMessage.error('创建应用失败，请稍后重试');
  }
};

// 返回合作伙伴申请页面
const goToPartnerApply = () => {
  console.log('【应用管理组件】返回合作伙伴申请页面');
  router.push('/partner/apply');
};

// 组件生命周期钩子
onMounted(async () => {
  console.log('【应用管理组件】组件挂载完成，DOM已更新');
  console.log('【应用管理组件】开始加载应用数据');
  
  try {
    // 获取用户信息
    await partnerStore.fetchCurrentUserInfo();
    console.log('【应用管理组件】当前合作伙伴信息:', partnerStore.partnerInfo);
    
    // 加载应用列表
    await loadApplications();
    
    // 输出窗口信息，帮助调试
    console.log('【应用管理组件】窗口大小:', {
      width: window.innerWidth,
      height: window.innerHeight
    });
  } catch (error) {
    console.error('【应用管理组件】加载数据失败:', error);
    loading.value = false;
    apiError.value = true;
  }
});
</script>

<style lang="scss">
@use '../styles/app-management.scss';
</style> 