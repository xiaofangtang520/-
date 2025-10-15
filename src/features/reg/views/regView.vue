<template>
  <div class="register-view">
    <div class="container">
      <!-- 注册卡片 -->
      <div class="register-card">
        <div class="logo-container">
          <div class="logo">
            <el-icon class="logo-icon"><Lock /></el-icon>
          </div>
        </div>

        <h1 class="page-title">邀请码注册</h1>

        <div v-if="inviteCode" class="invite-code-display" :class="{'is-error': !isValidInviteCode && inviteCode && !loading, 'is-loading': loading}">
          <span class="invite-code-label">您的邀请码:</span>
          <span class="invite-code-value">{{ inviteCode }}</span>

          <div v-if="loading" class="invite-code-status is-loading">
            <el-icon><Loading /></el-icon> 正在验证邀请码...
          </div>
          <div v-else-if="!isValidInviteCode && inviteCode" class="invite-code-status">
            <el-icon><CircleClose /></el-icon> {{ error || '邀请码无效' }}
          </div>
          <div v-else-if="isValidInviteCode" class="invite-code-status is-valid">
            <el-icon><CircleCheck /></el-icon> 邀请码有效
          </div>
        </div>

        <!-- 注册表单 -->
        <RegisterForm
          :loading="loading"
          :error="formError"
          :need-invite-code="!inviteCode"
          :default-invite-code="inviteCode"
          :disabled="!isValidInviteCode && !!inviteCode || loading"
          :submit-button-text="inviteCode ? '使用邀请码注册' : '立即注册'"
          @submit="handleRegister"
        />

        <!-- 全局错误信息 - 只在非邀请码错误时显示 -->
        <div v-if="formError && (!inviteCode || isValidInviteCode)" class="global-error">
          <el-icon><CircleClose /></el-icon>
          <span>{{ formError }}</span>
        </div>

        <!-- 已有账户提示 -->
        <div class="login-link-container">
          <p>已有账户？<router-link to="/login" class="login-link">立即登录</router-link></p>
        </div>
      </div>

      <!-- 版权信息 -->
      <div class="copyright">
        © {{ new Date().getFullYear() }} 版权所有
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed, onMounted, onBeforeMount } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { Loading, CircleCheck, CircleClose, Lock } from '@element-plus/icons-vue';
import RegisterForm from '../components/RegisterForm.vue';
import { registerApi } from '../api/register-api';
import type { RegisterPayload } from '../types';

export default defineComponent({
  name: 'RegisterView',
  components: {
    RegisterForm
  },
  setup() {
    try {
      console.log('【调试】RegisterView组件开始初始化');
      const route = useRoute();
      const router = useRouter();

      // 邀请码状态管理
      const inviteCode = ref('');
      const error = ref('');
      const formError = ref(''); // 单独为表单设置错误信息
      const loading = ref(false);
      const isValidInviteCode = ref(false);
      const errorType = ref('');

      // 判断是否有邀请码
      const hasInviteCode = computed(() => {
        return !!inviteCode.value && isValidInviteCode.value;
      });

      // 在组件挂载前记录路由信息
      onBeforeMount(() => {
        console.log('【调试】RegisterView组件挂载前');
        console.log('【调试】当前路由路径:', route.path);
        console.log('【调试】当前路由参数:', route.params);
        console.log('【调试】当前查询参数:', route.query);
        console.log('【调试】完整URL路径:', window.location.pathname);
        console.log('【调试】localStorage中的token:', localStorage.getItem('token'));
      });

      // 验证邀请码
      const validateInviteCode = async (code: string) => {
        if (!code) return;

        try {
          loading.value = true;
          error.value = '';
          errorType.value = '';

          console.log('【调试】开始验证邀请码:', code);

          const result = await registerApi.validateInviteCode(code);
          console.log('【调试】验证结果:', result);

          isValidInviteCode.value = result && result.valid === true;

          if (!isValidInviteCode.value && result.message) {
            error.value = result.message;
            errorType.value = result.errorType || '';

            if (errorType.value === 'rate_limit') {
              console.warn('【调试】请求频率限制:', error.value);
            } else if (errorType.value === 'invalid_code') {
              console.error('【调试】邀请码无效:', error.value);
            } else if (errorType.value === 'server_error') {
              console.error('【调试】服务器错误:', error.value);
            } else {
              console.error('【调试】验证失败:', error.value);
            }
          } else {
            console.log('【调试】邀请码有效');
          }
        } catch (err) {
          console.error('【调试】验证邀请码失败', err);
          isValidInviteCode.value = false;
          error.value = '验证失败，请稍后重试';
        } finally {
          loading.value = false;
        }
      };

      /**
       * 处理表单提交
       */
      const handleRegister = async (payload: RegisterPayload) => {
        console.log('【调试】开始处理注册表单提交:', payload);

        try {
          loading.value = true;
          formError.value = ''; // 清除表单错误

          // 确保邀请码包含在提交的数据中
          if (isValidInviteCode.value && inviteCode.value) {
            payload.inviteCode = inviteCode.value;
            console.log('【调试】添加邀请码到注册数据:', payload);
          }

          console.log('【调试】发送注册请求');
          const response = await registerApi.register(payload);

          console.log('【调试】注册成功:', response);

          // 不存储认证信息，避免路由守卫拦截
          // localStorage.setItem('token', response.token);
          // if (response.refreshToken) {
          //   localStorage.setItem('refreshToken', response.refreshToken);
          // }

          // 提示成功并跳转到登录页
          ElMessage.success('注册成功！请使用新账号登录');
          router.push({
            path: '/login',
            query: { registered: 'true' }  // 添加参数表示刚刚注册成功
          });
        } catch (err: any) {
          console.error('【调试】注册失败:', err);
          formError.value = err.message || '注册失败，请稍后重试';
        } finally {
          loading.value = false;
        }
      };

      // 组件挂载时检查URL中的邀请码
      onMounted(async () => {
        console.log('【调试】RegisterView组件已挂载');

        // 从URL获取邀请码
        let code = '';

        // 优先从路由参数获取
        if (route.params.inviteCode) {
          code = route.params.inviteCode as string;
          console.log('【调试】从路由参数获取邀请码:', code);
        }
        // 然后从查询参数获取
        else if (route.query.code) {
          code = route.query.code as string;
          console.log('【调试】从查询参数获取邀请码:', code);
        }
        // 最后尝试从URL路径获取
        else {
          // 从URL路径最后一段获取
          const pathParts = window.location.pathname.split('/');
          const lastPart = pathParts[pathParts.length - 1];

          // 检查最后一段是否可能是邀请码
          if (lastPart && lastPart.length >= 8 && !/register|login/.test(lastPart)) {
            code = lastPart;
            console.log('【调试】从URL路径获取邀请码:', code);
          }
        }

        // 设置邀请码并验证
        if (code) {
          inviteCode.value = code;
          console.log('【调试】最终使用的邀请码:', inviteCode.value);

          // 验证邀请码
          await validateInviteCode(code);
        } else {
          console.log('【调试】未找到邀请码');
        }
      });

      return {
        inviteCode,
        isValidInviteCode,
        error,
        formError,
        loading,
        hasInviteCode,
        handleRegister
      };
    } catch (error) {
      console.error('RegisterView setup 初始化异常:', error);
      return {};
    }
  }
});
</script>

<style lang="scss" scoped>
@use '../styles/RegisterView.scss';
</style>
