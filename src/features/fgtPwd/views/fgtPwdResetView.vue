<template>
  <div class="reset-password-view">
    <div class="container">
      <div class="reset-password-card">
        <div class="logo-container">
          <div class="logo">
            <el-icon class="logo-icon"><RefreshRight /></el-icon>
          </div>
        </div>
        <h1 class="page-title">重置密码</h1>
        <p class="page-description">请设置您的新密码</p>
        
        <form @submit.prevent="handleSubmit" class="reset-password-form">
          <div class="form-group">
            <div class="input-container">
              <el-input
                v-model="password"
                placeholder="请输入新密码"
                prefix-icon="Lock"
                :disabled="loading"
                type="password"
                show-password
                autocomplete="new-password"
                size="large"
                class="custom-input"
              />
            </div>
            <div v-if="errors && errors.password" class="error-message">{{ errors.password }}</div>
          </div>
          
          <div class="form-group">
            <div class="input-container">
              <el-input
                v-model="confirmPassword"
                placeholder="请确认新密码"
                prefix-icon="Lock"
                :disabled="loading"
                type="password"
                show-password
                autocomplete="new-password"
                size="large"
                class="custom-input"
              />
            </div>
            <div v-if="errors && errors.confirmPassword" class="error-message">{{ errors.confirmPassword }}</div>
          </div>
          
          <el-button
            type="primary"
            native-type="submit"
            :loading="loading"
            :disabled="!isValid || loading"
            class="submit-button"
            size="large"
          >
            重置密码
          </el-button>
          
          <div v-if="error" class="form-error">{{ error }}</div>
          <div v-if="success" class="success-message">
            密码重置成功！<router-link to="/login" class="login-link">立即登录</router-link>
          </div>
        </form>
      </div>
      
      <div class="copyright">
        © {{ new Date().getFullYear() }} 邀请码管理系统 - 版权所有
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, reactive, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { Lock, RefreshRight } from '@element-plus/icons-vue';
import { forgotPasswordApi } from '../api/fgtPwdApi';
import '../styles/fgtPwdResetView.scss';

export default defineComponent({
  name: 'ResetPasswordView',
  components: {
    Lock,
    RefreshRight
  },
  setup() {
    try {
      const route = useRoute();
      const router = useRouter();
      const token = ref(route.params.token as string);
      const password = ref('');
      const confirmPassword = ref('');
      const loading = ref(false);
      const error = ref('');
      const success = ref(false);
      
      // 表单错误
      const errors = reactive<{ password: string; confirmPassword: string }>({
        password: '',
        confirmPassword: ''
      });
      
      // 表单验证
      const validateForm = (): boolean => {
        let isValid = true;
        
        // 清除所有错误
        errors.password = '';
        errors.confirmPassword = '';
        error.value = '';
        
        // 验证密码
        if (!password.value) {
          errors.password = '请输入新密码';
          isValid = false;
        } else if (password.value.length < 6) {
          errors.password = '密码长度不能少于6个字符';
          isValid = false;
        }
        
        // 验证确认密码
        if (!confirmPassword.value) {
          errors.confirmPassword = '请确认新密码';
          isValid = false;
        } else if (password.value !== confirmPassword.value) {
          errors.confirmPassword = '两次输入的密码不一致';
          isValid = false;
        }
        
        return isValid;
      };
      
      // 表单是否有效
      const isValid = computed(() => {
        return password.value.length >= 6 && 
          confirmPassword.value.length >= 6 && 
          password.value === confirmPassword.value;
      });
      
      // 提交表单
      const handleSubmit = async () => {
        if (!validateForm()) {
          return;
        }
        
        loading.value = true;
        
        try {
          const result = await forgotPasswordApi.resetPassword(token.value, password.value);
          
          if (result.success) {
            success.value = true;
            ElMessage.success(result.message || '密码重置成功');
            
            // 5秒后自动跳转到登录页
            setTimeout(() => {
              router.push('/login');
            }, 5000);
          } else {
            error.value = result.message || '密码重置失败，请稍后重试';
            ElMessage.error(error.value);
          }
        } catch (err: any) {
          console.error('重置密码失败:', err);
          error.value = err.message || '密码重置失败，请稍后重试';
          ElMessage.error(error.value);
        } finally {
          loading.value = false;
        }
      };
      
      // 检查token
      onMounted(() => {
        if (!token.value) {
          error.value = '无效的重置链接';
          ElMessage.error(error.value);
        }
      });
      
      return {
        password,
        confirmPassword,
        loading,
        error,
        success,
        errors,
        isValid,
        handleSubmit
      };
    } catch (error) {
      console.error('fgtPwdResetView setup 初始化异常:', error);
      return {};
    }
  }
});
</script> 