<template>
  <form @submit.prevent="handleSubmit" class="login-form">
    <div class="form-group">
      <div class="input-container">
        <el-input
          v-model="form.username"
          placeholder="用户名/邮箱"
          :prefix-icon="User"
          :disabled="loading"
          autocomplete="username"
          size="large"
          class="custom-input"
        />
      </div>
      <div v-if="errors.username" class="error-message">{{ errors.username }}</div>
    </div>
    
    <div class="form-group">
      <div class="input-container">
        <el-input
          v-model="form.password"
          type="password"
          placeholder="密码"
          :prefix-icon="Lock"
          :disabled="loading"
          show-password
          autocomplete="current-password"
          size="large"
          class="custom-input"
        />
      </div>
      <div v-if="errors.password" class="error-message">{{ errors.password }}</div>
    </div>
    
    <div class="form-options">
      <el-checkbox v-model="form.remember" label="记住我" size="small" />
      <router-link to="/forgot-password" class="forgot-password">忘记密码?</router-link>
    </div>
    
    <el-button
      type="primary"
      native-type="submit"
      :loading="loading"
      :disabled="!isFormValid || loading"
      class="submit-button"
      size="large"
    >
      登录
    </el-button>
    
    <div v-if="error" class="form-error">{{ error }}</div>
  </form>
</template>

<script setup lang="ts">
import { reactive, computed, onMounted } from 'vue';
import { User, Lock } from '@element-plus/icons-vue';

// 直接导入所需的类型和工具，避免循环依赖
import { LoginFormData, LoginFormErrors } from '../types/loginTypes';
import { isLoginFormValid } from '../utils/loginValidator';
import { prepareLoginSubmit } from '../services/loginFormService';

// 定义组件属性
const props = defineProps({
  loading: {
    type: Boolean,
    default: false
  },
  error: {
    type: String,
    default: ''
  }
});

// 定义事件
const emit = defineEmits(['submit']);

// 表单数据
const form = reactive<LoginFormData>({
  username: '',
  password: '',
  remember: false
});

// 表单错误
const errors = reactive<LoginFormErrors>({
  username: '',
  password: ''
});

// 表单有效性
const isFormValid = computed(() => isLoginFormValid(form));

// 提交表单
const handleSubmit = () => {
  const submitData = prepareLoginSubmit(form, errors);
  if (submitData) {
    emit('submit', submitData);
  }
};

// 修复移动端触摸事件
onMounted(() => {
  // 阻止默认触摸行为，防止页面滑动
  const formElement = document.querySelector('.login-form');
  if (formElement) {
    formElement.addEventListener('touchmove', (e) => {
      e.preventDefault();
    }, { passive: false });
  }
});
</script>

<style scoped>
/* 登录表单样式 */
.login-form {
  width: 100%;
}

.form-group {
  margin-bottom: 20px;
}

.input-container {
  position: relative;
}

.custom-input {
  width: 100%;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.forgot-password {
  color: #409eff;
  text-decoration: none;
  font-size: 14px;
}

.submit-button {
  width: 100%;
  margin-bottom: 15px;
}

.error-message, .form-error {
  color: #f56c6c;
  font-size: 12px;
  margin-top: 5px;
}

/* 移动端适配 */
@media (max-width: 480px) {
  .form-group {
    margin-bottom: 15px;
  }
  
  .form-options {
    margin-bottom: 15px;
  }
  
  .submit-button {
    margin-bottom: 10px;
  }
}
</style> 