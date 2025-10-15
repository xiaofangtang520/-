<template>
  <div class="admin-layout">
    <main class="content">
      <slot></slot>
    </main>
    
    <footer class="footer">
      <p>&copy; {{ new Date().getFullYear() }} 邀请码系统 - 管理后台</p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { login } from '@/features';
import { clearAuthTokens } from '@/features/login/utils';

const router = useRouter();
const username = ref('管理员');

// 获取用户信息
const fetchUserInfo = () => {
  // 这里应该从实际API获取用户信息
  const token = localStorage.getItem('token');
  if (!token) {
    router.push('/login');
  } else {
    // 模拟获取用户信息
    setTimeout(() => {
      username.value = localStorage.getItem('username') || '管理员';
    }, 100);
  }
};

// 处理用户菜单命令
const handleUserCommand = (command: string) => {
  if (command === 'profile') {
    router.push('/admin/profile');
  }
};

// 退出登录
const logout = () => {
  console.log('【AdminLayout】退出登录对话框显示');
  
  ElMessageBox.confirm(
    '确定要退出登录吗?',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    console.log('【AdminLayout】用户确认退出登录');
    
    // 使用统一的方法清除token
    console.log('【AdminLayout】调用clearAuthTokens()');
    clearAuthTokens();
    
    // 移除username (clearAuthTokens不处理这个)
    console.log('【AdminLayout】移除localStorage中的username');
    localStorage.removeItem('username');

    // 提示成功
    console.log('【AdminLayout】显示退出成功提示');
    ElMessage.success('已退出登录');

    // 跳转到登录页
    console.log('【AdminLayout】准备跳转到登录页');
    router.push('/login');
  }).catch(() => {
    console.log('【AdminLayout】用户取消退出登录');
    // 用户取消退出
  });
};

// 组件挂载时获取用户信息
onMounted(() => {
  fetchUserInfo();
});
</script>

<style scoped>
.admin-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.content {
  flex: 1;
  padding: 24px;
  background-color: #f0f2f5;
  overflow-y: auto;
}

.footer {
  background-color: #f0f0f0;
  text-align: center;
  padding: 15px 0;
  color: #666;
  font-size: 14px;
}
</style> 