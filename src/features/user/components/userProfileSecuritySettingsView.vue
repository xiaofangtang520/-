<template>
  <div class="security-list">
    <div class="security-item">
      <div class="security-icon">
        <el-icon><Lock /></el-icon>
      </div>
      <div class="security-info">
        <h3>账户密码</h3>
        <p>上次修改时间: {{ formatDate(lastPasswordChange) }}</p>
      </div>
      <div class="security-action">
        <el-button size="small" @click="$emit('switchTab', 'password')">修改密码</el-button>
      </div>
    </div>

    <div class="security-item">
      <div class="security-icon">
        <el-icon><Message /></el-icon>
      </div>
      <div class="security-info">
        <h3>账户邮箱</h3>
        <p>{{ email || '未设置' }}</p>
      </div>
      <div class="security-action">
        <el-button size="small" disabled>已验证</el-button>
      </div>
    </div>
    
    <div class="security-item">
      <div class="security-icon">
        <el-icon><SwitchButton /></el-icon>
      </div>
      <div class="security-info">
        <h3>退出登录</h3>
        <p>安全退出当前账号</p>
      </div>
      <div class="security-action">
        <el-button size="small" type="danger" @click="confirmLogout">退出登录</el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue';
import { Lock, Message, SwitchButton } from '@element-plus/icons-vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import { useCommonAuthStore } from '@/features/login/store/auth-store';
import { useRouter } from 'vue-router';

const props = defineProps({
  email: {
    type: String,
    default: ''
  },
  lastPasswordChange: {
    type: String,
    default: new Date().toISOString()
  }
});

const emit = defineEmits(['switchTab', 'logout']);

const router = useRouter();
const authStore = useCommonAuthStore();

// 格式化日期
const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  } catch (error) {
    return '未知';
  }
};

// 确认退出登录
const confirmLogout = () => {
  ElMessageBox.confirm(
    '确定要退出登录吗?',
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(async () => {
    try {
      // 使用统一的authStore退出方法
      await authStore.logout();
      // 由于logout方法内部已处理跳转和提示，这里不需要额外处理
    } catch (error) {
      console.error('退出登录失败:', error);
      ElMessage.error('退出登录失败，请重试');
    }
  }).catch(() => {
    // 用户取消操作
  });
};
</script>

<style lang="scss" scoped>
.security-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
  
  .security-item {
    display: flex;
    align-items: center;
    padding: 15px;
    border-radius: 4px;
    background-color: #f8f9fa;
    transition: all 0.3s;
    
    &:hover {
      background-color: #ecf5ff;
    }
    
    .security-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 50px;
      height: 50px;
      background-color: #e6f1fc;
      border-radius: 50%;
      margin-right: 15px;
      
      .el-icon {
        font-size: 24px;
        color: #409eff;
      }
    }
    
    .security-info {
      flex: 1;
      
      h3 {
        margin: 0 0 5px 0;
        font-size: 16px;
      }
      
      p {
        margin: 0;
        color: #606266;
        font-size: 14px;
      }
    }
    
    .security-action {
      margin-left: 10px;
    }
  }
}
</style> 