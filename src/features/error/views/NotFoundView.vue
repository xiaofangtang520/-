<template>
  <div class="not-found">
    <div class="container">
      <div class="error-container">
        <div class="error-code">404</div>
        <h1 class="error-title">页面不存在</h1>
        <p class="error-description">
          抱歉，您访问的页面不存在或已被删除。
        </p>
        <div class="actions">
          <el-button type="primary" @click="goHome">返回首页</el-button>
          <el-button @click="goBack">返回上一页</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';

const router = useRouter();

// 返回首页
const goHome = () => {
  router.push({ path: '/' });
};

// 返回上一页
const goBack = () => {
  router.back();
};
</script>

<style scoped lang="scss">
.not-found {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--background-color-base);
  padding: 2rem 1rem;
}

.error-container {
  max-width: 600px;
  text-align: center;
  padding: 3rem;
  background-color: white;
  border-radius: var(--border-radius-base);
  box-shadow: var(--box-shadow-light);
}

.error-code {
  font-size: 10rem;
  font-weight: 700;
  line-height: 1;
  color: var(--color-primary);
  margin-bottom: 1rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.error-title {
  font-size: 2rem;
  margin-bottom: 1.5rem;
  color: var(--color-text-primary);
}

.error-description {
  color: var(--color-text-regular);
  margin-bottom: 2rem;
  font-size: 1.1rem;
}

.actions {
  display: flex;
  justify-content: center;
  gap: 1rem;
}

@media (max-width: 576px) {
  .error-code {
    font-size: 6rem;
  }
  
  .error-title {
    font-size: 1.5rem;
  }
  
  .error-container {
    padding: 2rem 1rem;
  }
  
  .actions {
    flex-direction: column;
    gap: 0.5rem;
  }
}
</style> 