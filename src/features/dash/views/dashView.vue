<template>
  <div class="dashboard-view">
    <div class="app-grid">
      <!-- 邀请记录按钮 -->
      <div class="app-item" @click="navigateToInvitations">
        <div class="app-icon invite-icon">
          <el-icon><Document /></el-icon>
        </div>
        <div class="app-name">邀请记录</div>
      </div>

      <!-- 个人中心按钮 -->
      <div class="app-item" @click="navigateToProfile">
        <div class="app-icon profile-icon">
          <el-icon><Setting /></el-icon>
        </div>
        <div class="app-name">个人中心</div>
      </div>

      <!-- 系统公告按钮 -->
      <div class="app-item" @click="navigateToNotices">
        <div class="app-icon notice-icon">
          <el-badge :value="unreadNoticeCount || undefined" :hidden="!unreadNoticeCount">
            <el-icon><Bell /></el-icon>
          </el-badge>
        </div>
        <div class="app-name">系统公告</div>
      </div>

      <!-- 授权合作按钮 -->
      <div class="app-item" @click="navigateToAuthPartner">
        <div class="app-icon auth-partner-icon">
          <el-icon><Link /></el-icon>
        </div>
        <div class="app-name">授权合作</div>
      </div>
      
      <!-- 管理控制台按钮 - 仅管理员可见 -->
      <div v-if="isAdmin" class="app-item" @click="navigateToAdminDashboard">
        <div class="app-icon admin-icon">
          <el-icon><Monitor /></el-icon>
        </div>
        <div class="app-name">管理控制台</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 添加一个全局的页面级错误处理，捕获所有未处理异常
window.addEventListener('error', (event) => {
  console.error('【系统日志】DashboardView页面错误:', {
    message: event.message,
    filename: event.filename,
    lineno: event.lineno,
    colno: event.colno
  });
});

// 捕获未处理的Promise错误
window.addEventListener('unhandledrejection', (event) => {
  console.error('【系统日志】DashboardView未处理的Promise错误:', event.reason);
});

import { ref, onMounted, onBeforeMount, onErrorCaptured, computed } from 'vue';
import { useRouter } from 'vue-router';
import { Document, Setting, Bell, Link, Monitor } from '@element-plus/icons-vue';

// 详细的组件加载追踪日志
console.log('【DashboardView】组件脚本开始执行', { 时间戳: Date.now(), 路径: window.location.pathname });

// 错误捕获处理器
onErrorCaptured((err, instance, info) => {
  console.error('【DashboardView】捕获到组件错误:', { 
    错误消息: err.message, 
    组件实例: instance ? '存在' : '不存在',
    错误类型: info,
    堆栈: err.stack 
  });
  
  // 返回false允许错误继续传播
  return false;
});

console.log('【系统日志】========== DashboardView 组件加载 ==========');

const router = useRouter();
const unreadNoticeCount = ref(0);

console.log('【DashboardView】路由初始化完成', {
  当前路由: router.currentRoute.value.fullPath,
  路由名称: router.currentRoute.value.name,
});

// 判断是否是管理员（简化版）
const isAdmin = computed(() => {
  const role = localStorage.getItem('userRole');
  
  console.log('【仪表盘】检查管理员权限，角色为:', role);
  
  // 简单判断是否为admin角色
  return typeof role === 'string' && role.toLowerCase() === 'admin';
});

// 生命周期钩子
onBeforeMount(() => {
  try {
    console.log('【DashboardView】beforeMount 钩子执行', {
      时间戳: Date.now(),
      DOM状态: document.readyState,
      app元素: !!document.getElementById('app')
    });
  } catch (err) {
    console.error('【系统日志】DashboardView beforeMount 钩子错误:', err);
  }
});

// 页面加载时执行
onMounted(() => {
  console.log('【仪表盘】组件已挂载');
  
  // 检查DOM结构
  setTimeout(() => {
    try {
      console.log('【DashboardView】DOM结构检查 (挂载后200ms)', {
        dashboardView存在: !!document.querySelector('.dashboard-view'),
        组件元素数量: document.querySelectorAll('.dashboard-view *').length,
        视图状态: {
          路径: window.location.pathname,
          参数: window.location.search,
          是否有token: !!localStorage.getItem('token')
        }
      });
    } catch (domErr) {
      console.error('【DashboardView】DOM检查错误:', domErr);
    }
  }, 200);
});

// 导航到邀请记录页面
const navigateToInvitations = () => {
  console.log('【仪表盘】导航到邀请记录页面');
  router.push('/invitation/records');
};

// 导航到个人中心页面
const navigateToProfile = () => {
  console.log('【仪表盘】导航到个人中心页面');
  router.push('/user/profile');
};

// 导航到系统公告页面
const navigateToNotices = () => {
  console.log('【仪表盘】导航到系统公告页面');
  router.push('/notices');
};

// 导航到授权合作页面
const navigateToAuthPartner = () => {
  console.log('【仪表盘】导航到授权合作页面');
  router.push('/partner/apply');
};

// 导航到管理控制台
const navigateToAdminDashboard = () => {
  console.log('【仪表盘】导航到管理控制台');
  router.push('/admin/dashboard');
};

// 记录脚本加载完成
console.log('【DashboardView】组件脚本加载完成', { 时间戳: Date.now() });
</script>

<style lang="scss" scoped>
/* 样式导入调试 */
@use '../styles/dashDashboardView.scss' as dashboard;
@use '../styles/dashAppIcons.scss' as icons;

/* 确认样式正确导入的辅助样式 */
.style-import-check {
  display: none;
}
</style>
