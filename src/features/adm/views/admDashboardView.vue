<template>
  <div class="admin-dashboard-view">
    <div class="page-header">
      <div class="header-content">
        <div class="back-button-container">
          <el-button class="back-button" text @click="navigateTo('/')">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
          <h1>管理控制台</h1>
        </div>
      </div>
    </div>
    
    <div class="admin-grid">
      <!-- 用户管理按钮 -->
      <div class="admin-item" @click="navigateTo('/admin/users')">
        <div class="admin-icon user-icon">
          <el-icon><User /></el-icon>
        </div>
        <div class="admin-name">用户管理</div>
      </div>

      <!-- 邀请码管理按钮 -->
      <div class="admin-item" @click="navigateTo('/admin/invitations')">
        <div class="admin-icon invite-icon">
          <el-icon><Ticket /></el-icon>
        </div>
        <div class="admin-name">邀请码管理</div>
      </div>

      <!-- 合作伙伴申请按钮 -->
      <div class="admin-item" @click="navigateTo('/admin/partner-applications')">
        <div class="admin-icon application-icon">
          <el-badge v-if="pendingApplications > 0" :value="pendingApplications" type="warning">
            <el-icon><Document /></el-icon>
          </el-badge>
          <el-icon v-else><Document /></el-icon>
        </div>
        <div class="admin-name">合作伙伴申请</div>
      </div>

      <!-- 合作伙伴管理按钮 -->
      <div class="admin-item" @click="navigateTo('/admin/partners')">
        <div class="admin-icon partner-icon">
          <el-icon><UserFilled /></el-icon>
        </div>
        <div class="admin-name">合作伙伴管理</div>
      </div>

      <!-- 系统设置按钮 -->
      <div class="admin-item" @click="navigateTo('/admin/system')">
        <div class="admin-icon setting-icon">
          <el-icon><Setting /></el-icon>
        </div>
        <div class="admin-name">系统设置</div>
      </div>
    </div>

    <!-- 系统统计信息卡片 -->
    <div class="stats-section">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card shadow="hover" class="stats-card">
            <template #header>
              <div class="card-header">
                <span>总用户数</span>
              </div>
            </template>
            <div class="stats-value">{{ stats.userCount || 0 }}</div>
          </el-card>
        </el-col>
        
        <el-col :span="6">
          <el-card shadow="hover" class="stats-card">
            <template #header>
              <div class="card-header">
                <span>今日注册</span>
              </div>
            </template>
            <div class="stats-value">{{ stats.todayRegister || 0 }}</div>
          </el-card>
        </el-col>
        
        <el-col :span="6">
          <el-card shadow="hover" class="stats-card">
            <template #header>
              <div class="card-header">
                <span>合作伙伴数</span>
              </div>
            </template>
            <div class="stats-value">{{ stats.partnerCount || 0 }}</div>
          </el-card>
        </el-col>
        
        <el-col :span="6">
          <el-card shadow="hover" class="stats-card">
            <template #header>
              <div class="card-header">
                <span>待审申请</span>
              </div>
            </template>
            <div class="stats-value">{{ stats.pendingApplications || 0 }}</div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { admDashboardApi } from '../api';
import { 
  User, 
  UserFilled, 
  Ticket, 
  Document, 
  Setting, 
  ArrowLeft
} from '@element-plus/icons-vue';

const router = useRouter();
const stats = ref({
  userCount: 0,
  todayRegister: 0,
  partnerCount: 0,
  pendingApplications: 0
});

// 是否正在加载
const loading = ref(false);

// 获取待审核的合作伙伴申请数
const pendingApplications = computed(() => stats.value.pendingApplications);

// 页面加载时获取统计数据
onMounted(async () => {
  fetchDashboardData();
});

// 获取仪表盘数据
const fetchDashboardData = async () => {
  loading.value = true;
  try {
    // 获取系统统计数据
    const response = await admDashboardApi.getSystemStats();
    
    if (response && response.data) {
      // 映射后端返回的字段名到前端使用的字段名
      const apiData = response.data.data || response.data;
      
      stats.value = {
        userCount: apiData.totalUsers || 0,
        todayRegister: apiData.todayRegister || 0,
        partnerCount: apiData.totalPartners || 0,
        pendingApplications: apiData.pendingApplications || 0
      };
    } else {
      console.error('【仪表盘】API返回数据格式不正确:', response);
      ElMessage.warning('获取统计数据格式异常');
    }
  } catch (error) {
    console.error('【仪表盘】获取统计数据失败', error);
    ElMessage.error('获取统计数据失败，请稍后重试');
  } finally {
    loading.value = false;
  }
};

// 导航到指定页面
const navigateTo = (path: string) => {
  router.push(path);
};
</script>

<style lang="scss" scoped>
@use '@/shared/styles/common/page-header.scss';
@use '../styles/admin-dashboard.scss';
</style> 