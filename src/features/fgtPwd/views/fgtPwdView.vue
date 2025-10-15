<template>
  <div class="fgtPwdView">
    <div class="container">
      <div class="fgtPwdView-card">
        <div class="logo-container">
          <div class="logo">
            <el-icon class="logo-icon"><Key /></el-icon>
          </div>
        </div>
        <h1 class="page-title">找回密码</h1>
        <p class="page-description">请输入您的注册邮箱，我们将向您发送重置密码的链接</p>
        
        <form @submit.prevent="handleSubmit" class="fgtPwdView-form">
          <div class="form-group">
            <div class="input-container">
              <el-input
                v-model="email"
                placeholder="请输入邮箱地址"
                prefix-icon="Message"
                :disabled="loading"
                type="email"
                autocomplete="email"
                size="large"
                class="custom-input"
              />
            </div>
            <div v-if="error" class="error-message">{{ error }}</div>
          </div>
          
          <el-button
            type="primary"
            native-type="submit"
            :loading="loading"
            :disabled="!isEmailValid || loading"
            class="submit-button"
            size="large"
          >
            发送重置链接
          </el-button>
          
          <div v-if="success" class="success-message">
            重置密码链接已发送到您的邮箱，请查收
          </div>
        </form>
        
        <div class="back-link-container">
          <router-link to="/login" class="back-link">
            <el-icon><ArrowLeft /></el-icon> 返回登录
          </router-link>
        </div>
      </div>
      
      <div class="copyright">
        © {{ new Date().getFullYear() }} 邀请码管理系统 - 版权所有
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { Message, Key, ArrowLeft } from '@element-plus/icons-vue';
import { forgotPasswordApi } from '../api/fgtPwdApi';

export default defineComponent({
  name: 'ForgotPasswordView',
  components: {
    Message,
    Key,
    ArrowLeft
  },
  setup() {
    try {
      const email = ref('');
      const loading = ref(false);
      const error = ref('');
      const success = ref(false);
      
      // 验证邮箱格式
      const isEmailValid = computed(() => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email.value);
      });
      
      // 提交忘记密码表单
      const handleSubmit = async () => {
        if (!isEmailValid.value) {
          error.value = '请输入有效的邮箱地址';
          return;
        }
        
        error.value = '';
        loading.value = true;
        success.value = false;
        
        try {
          const result = await forgotPasswordApi.forgotPassword(email.value);
          
          if (result.success) {
            success.value = true;
            ElMessage.success(result.message || '重置密码链接已发送到您的邮箱');
          } else {
            error.value = result.message || '发送重置链接失败，请稍后重试';
            ElMessage.error(error.value);
          }
        } catch (err: any) {
          console.error('忘记密码请求失败:', err);
          error.value = err.message || '发送重置链接失败，请稍后重试';
          ElMessage.error(error.value);
        } finally {
          loading.value = false;
        }
      };
      
      return {
        email,
        loading,
        error,
        success,
        isEmailValid,
        handleSubmit
      };
    } catch (error) {
      console.error('fgtPwdView setup 初始化异常:', error);
      return {};
    }
  }
});
</script>

<style src="../styles/fgtPwdView.scss" lang="scss" scoped></style> 