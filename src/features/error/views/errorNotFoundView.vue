<template>
  <div class="not-found">
    <div class="error-container">
      <div class="error-code">404</div>
      <h1 class="error-title">页面未找到</h1>
      <p class="error-message">您访问的页面不存在或已被移除</p>
      
      <!-- 添加调试信息区域 -->
      <div class="debug-info" v-if="showDebugInfo">
        <h3>调试信息</h3>
        <div class="debug-info-content">
          <p><strong>当前路径:</strong> {{ currentPath }}</p>
          <p><strong>参考路径:</strong> {{ referrer }}</p>
          <p><strong>合作伙伴状态:</strong> {{ isPartner ? '是' : '否' }}</p>
          <p><strong>用户已登录:</strong> {{ isAuthenticated ? '是' : '否' }}</p>
        </div>
      </div>
      
      <div class="actions">
        <el-button type="primary" @click="goHome" round>
          返回首页
        </el-button>
        <el-button @click="goBack" round>
          返回上一页
        </el-button>
        <el-button @click="toggleDebugInfo" type="info" size="small" text>
          {{ showDebugInfo ? '隐藏调试信息' : '显示调试信息' }}
        </el-button>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { isPartner } from '@/features/partner-management/utils/partner-state';

export default defineComponent({
  name: 'NotFoundView',
  setup() {
    const router = useRouter();
    const currentPath = ref('');
    const referrer = ref('');
    const isPartner = ref(false);
    const isAuthenticated = ref(false);
    const showDebugInfo = ref(false);
    
    try {
      onMounted(() => {
        // 获取调试信息
        currentPath.value = window.location.href;
        referrer.value = document.referrer;
        isPartner.value = localStorage.getItem('isPartner') === 'true';
        isAuthenticated.value = localStorage.getItem('token') !== null;
        
        // 记录日志
        console.error('【404页面】页面未找到:', currentPath.value);
        console.log('【404页面】合作伙伴状态:', isPartner.value);
        console.log('【404页面】认证状态:', isAuthenticated.value);
      });
      
      // 返回首页
      const goHome = () => {
        router.push('/');
      };
      
      // 返回上一页
      const goBack = () => {
        router.go(-1);
      };
      
      // 切换调试信息显示
      const toggleDebugInfo = () => {
        showDebugInfo.value = !showDebugInfo.value;
      };
      
      return {
        goHome,
        goBack,
        toggleDebugInfo,
        showDebugInfo,
        currentPath,
        referrer,
        isPartner,
        isAuthenticated
      };
    } catch (error) {
      console.error('NotFoundView setup 初始化异常:', error);
      return {};
    }
  }
});
</script>

<style lang="scss" scoped>
.not-found {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f5f7fa;
  
  .error-container {
    text-align: center;
    padding: 30px;
    background-color: #fff;
    border-radius: 8px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
    max-width: 500px;
  }
  
  .error-code {
    font-size: 120px;
    color: #409eff;
    font-weight: bold;
    line-height: 1;
  }
  
  .error-title {
    font-size: 28px;
    color: #303133;
    margin: 20px 0 10px;
  }
  
  .error-message {
    font-size: 16px;
    color: #606266;
    margin-bottom: 30px;
  }
  
  .actions {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 20px;
  }
  
  .debug-info {
    margin: 20px 0;
    padding: 15px;
    border: 1px dashed #dcdfe6;
    border-radius: 4px;
    background-color: #f8f9fa;
    text-align: left;
    
    h3 {
      margin-top: 0;
      color: #409eff;
      margin-bottom: 10px;
    }
    
    .debug-info-content {
      p {
        margin: 5px 0;
        font-size: 14px;
        color: #606266;
      }
    }
  }
}
</style> 