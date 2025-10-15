<template>
  <div class="user-info-card">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>个人信息</span>
          <el-button link @click="goToProfile">查看更多</el-button>
        </div>
      </template>
      
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="3" animated />
      </div>
      
      <div v-else-if="error" class="error-container">
        <div class="error-friendly">
          <el-avatar :size="64" icon="el-icon-user" style="background-color: #f0f2f5;"/>
          <h3 class="error-title">个人信息暂时不可用</h3>
          <p class="error-text">请稍后再试</p>
        </div>
      </div>
      
      <div v-else-if="!user" class="empty-container">
        <el-empty description="暂无用户信息" />
      </div>
      
      <div v-else class="user-info">
        <div class="user-avatar">
          <el-avatar :size="64" :src="user.avatar || ''">
            {{ getNameInitial(user.username) }}
          </el-avatar>
        </div>
        
        <div class="user-details">
          <h3 class="username">{{ user.username }}</h3>
          <p class="email">{{ user.email }}</p>
          
          <div class="stats">
            <div class="stat-item">
              <div class="stat-value">{{ stats?.invitationCount || 0 }}</div>
              <div class="stat-label">邀请人数</div>
            </div>
            
            <div class="stat-item">
              <div class="stat-value">{{ stats?.registeredDays || 0 }}</div>
              <div class="stat-label">注册天数</div>
            </div>
            
            <div class="stat-item">
              <div class="stat-value">{{ formatLastLoginTime(stats?.lastLoginTime) }}</div>
              <div class="stat-label">上次登录</div>
            </div>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
// 移除auth模块引用
// import { useAuthStore } from '@/features/auth/store/auth-store';
// import type { UserInfo } from '@/features/auth/types';
import type { UserStats } from '../types';

// 定义自己的UserInfo类型
interface UserInfo {
  username: string;
  email?: string;
  avatar?: string;
  role?: string;
  [key: string]: any;
}

const props = defineProps<{
  user?: UserInfo | null;
  stats?: UserStats | null;
  loading?: boolean;
  error?: string | null;
}>();

const router = useRouter();
// const authStore = useAuthStore();

// 直接使用props中的用户信息
const currentUser = computed(() => {
  // 如果props中有用户信息，直接使用
  if (props.user) return props.user;
  
  // 否则从localStorage获取基本用户信息
  const username = localStorage.getItem('username');
  if (!username) return null;
  
  return {
    username,
    role: localStorage.getItem('userRole') || 'user'
  } as UserInfo;
});

// 获取用户名首字母（用于头像）
const getNameInitial = (name: string): string => {
  return name ? name.charAt(0).toUpperCase() : '?';
};

// 格式化上次登录时间
const formatLastLoginTime = (time?: string): string => {
  if (!time) return '未知';
  
  try {
    const date = new Date(time);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return '今天';
    } else if (diffDays === 1) {
      return '昨天';
    } else if (diffDays < 7) {
      return `${diffDays}天前`;
    } else {
      return date.toLocaleDateString();
    }
  } catch (err) {
    return '未知';
  }
};

// 前往个人资料页
const goToProfile = () => {
  router.push('/user/profile');
};
</script>

<style scoped lang="scss">
.user-info-card {
  width: 100%;
  box-sizing: border-box;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  span {
    font-size: 16px;
    font-weight: 500;
    color: var(--color-text-primary);
  }
}

.loading-container,
.error-container,
.empty-container {
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.error-container,
.empty-container {
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.error-friendly {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 20px;
}

.error-title {
  margin: 10px 0 5px;
  color: #606266;
  font-weight: normal;
}

.error-text {
  margin: 0;
  color: #909399;
  font-size: 14px;
}

.user-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.user-avatar {
  margin-bottom: 1rem;
}

.username {
  margin: 0.5rem 0;
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--color-text-primary);
}

.email {
  margin: 0 0 1rem;
  color: var(--color-text-secondary);
  font-size: 0.875rem;
}

.stats {
  display: flex;
  justify-content: space-between;
  width: 100%;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--border-color-lighter);
}

.stat-item {
  flex: 1;
  padding: 0 0.5rem;
  
  &:not(:last-child) {
    border-right: 1px solid var(--border-color-lighter);
  }
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--color-primary);
}

.stat-label {
  font-size: 0.75rem;
  color: var(--color-text-secondary);
  margin-top: 0.25rem;
}

@media (max-width: 576px) {
  .user-info {
    flex-direction: column;
  }
  
  .user-avatar {
    margin-right: 0;
    margin-bottom: 1rem;
  }
}
</style> 