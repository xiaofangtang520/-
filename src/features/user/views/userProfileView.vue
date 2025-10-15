<template>
  <div class="profile-view">
    <div class="page-header">
      <div class="header-content">
        <div class="back-button-container">
          <el-button class="back-button" text @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
          <h1>个人资料</h1>
        </div>
      </div>
    </div>

    <el-card shadow="hover" class="profile-card">
      <el-tabs v-model="activeTab">
        <!-- 基本资料 -->
        <el-tab-pane label="基本资料" name="basic">
          <ProfileBasicForm
            :profile="userStore.profile as UserProfile | null"
            :loading="userStore.loading"
            :error="userStore.error || ''"
            @update="handleProfileUpdate"
            @reload="loadUserProfile"
          />
        </el-tab-pane>

        <!-- 修改密码 -->
        <el-tab-pane label="修改密码" name="password">
          <ProfilePasswordForm
            :loading="userStore.loading"
            @submit="handleChangePassword"
            @reset="resetPasswordForm"
          />
        </el-tab-pane>

        <!-- 账户安全 -->
        <el-tab-pane label="账户安全" name="security">
          <ProfileSecuritySettings
            :email="userStore.profile?.email"
            :lastPasswordChange="securityInfo.lastPasswordChange"
            @switchTab="activeTab = $event"
            @logout="handleLogout"
          />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useUserStore } from '../store/user-store';
import { ArrowLeft } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import { useCommonAuthStore } from '@/features/login/store/auth-store';
import ProfileBasicForm from '../components/ProfileBasicForm.vue';
import ProfilePasswordForm from '../components/ProfilePasswordForm.vue';
import ProfileSecuritySettings from '../components/ProfileSecuritySettings.vue';
import type { UpdateProfileRequest, ChangePasswordRequest, UserProfile } from '../types';
import { ElMessage } from 'element-plus';

// 获取用户状态管理
const userStore = useUserStore();
const authStore = useCommonAuthStore();
const router = useRouter();

// 当前选中的标签页
const activeTab = ref('basic');

// 账户安全信息
const securityInfo = reactive({
  lastPasswordChange: new Date().toISOString()
});

// 页面加载时获取用户资料
onMounted(async () => {
  await loadUserProfile();
});

// 加载用户资料
const loadUserProfile = async () => {
  try {
    await userStore.loadUserProfile();
    console.log('加载用户资料成功');
  } catch (error) {
    console.error('【个人资料页】加载用户资料失败:', error);
    ElMessage.error('加载用户资料失败，请刷新重试');
  }
};

// 处理个人资料更新
const handleProfileUpdate = async (data: UpdateProfileRequest) => {
  try {
    await userStore.updateProfile(data);
    ElMessage.success('个人资料更新成功');
  } catch (error) {
    console.error('更新个人资料失败:', error);
    ElMessage.error('更新个人资料失败，请重试');
  }
};

// 处理密码修改
const handleChangePassword = async (data: ChangePasswordRequest) => {
  try {
    await userStore.changePassword(data);
    ElMessage.success('密码修改成功');
    securityInfo.lastPasswordChange = new Date().toISOString();
  } catch (error) {
    console.error('修改密码失败:', error);
    ElMessage.error('修改密码失败，请重试');
  }
};

// 重置密码表单 - 保留函数接口保持一致性
const resetPasswordForm = () => {
  console.log('密码表单已重置');
};

// 处理退出登录
const handleLogout = async () => {
  try {
    // 已在子组件中处理
    console.log('用户已退出登录');
  } catch (error) {
    console.error('退出登录失败:', error);
  }
};

// 返回按钮逻辑
const goBack = () => {
  router.push('/dashboard');
};
</script>

<style lang="scss" scoped>
.profile-view {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px;
  
  .page-header {
    margin-bottom: 20px;
    
    .header-content {
      display: flex;
      align-items: center;
      
      .back-button-container {
        display: flex;
        align-items: center;
        
        h1 {
          margin: 0;
          font-size: 22px;
        }
      }
    }
  }
  
  .profile-card {
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    
    :deep(.el-tabs__header) {
      margin-bottom: 20px;
    }
  }
}
</style>
