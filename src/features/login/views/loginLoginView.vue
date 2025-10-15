<template>
  <div class="login-view">
    <div class="container">
      <div class="login-card">
        <div class="logo-container">
          <div class="logo">
            <el-icon class="logo-icon"><Lock /></el-icon>
          </div>
        </div>
        <h1 class="page-title">账户登录</h1>
        <p class="page-description">请输入您的账号和密码</p>

        <LoginForm
          :loading="loading"
          :error="error"
          @submit="handleLogin"
        />

        <!-- 添加详细错误信息显示 -->
        <div v-if="showDetailedError" class="detailed-error">
          <el-alert
            title="登录失败"
            type="error"
            :description="detailedError"
            show-icon
            :closable="true"
            @close="clearDetailedError"
          >
            <template #default>
              <div class="error-details">
                <p>{{ error }}</p>
                <el-button v-if="hasErrorDetails" type="text" @click="toggleErrorDetails">
                  {{ showErrorDetails ? '隐藏详情' : '显示详情' }}
                </el-button>
              </div>
            </template>
          </el-alert>
          
          <div v-if="showErrorDetails" class="error-technical-details">
            <pre>{{ errorDetails }}</pre>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 添加一个全局的页面级错误处理，捕获所有未处理异常
window.addEventListener('error', (event) => {
  console.error('【系统日志】LoginView页面错误:', {
    message: event.message,
    filename: event.filename,
    lineno: event.lineno,
    colno: event.colno
  });
});

// 捕获未处理的Promise错误
window.addEventListener('unhandledrejection', (event) => {
  console.error('【系统日志】LoginView未处理的Promise错误:', event.reason);
});

// 导入模块必须放在脚本最顶层
import { ref, onMounted, onBeforeMount, onErrorCaptured, getCurrentInstance } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage } from 'element-plus';
import { Lock } from '@element-plus/icons-vue';
import LoginForm from '../components/loginLoginForm.vue';
import { loginApi } from '../api/loginApi';
import type { LoginPayload } from '../types';
import { setUserRole } from '../utils/loginPermission';
import { UserRole } from '../types/loginPermissions';
import { saveAccessToken, saveAuthTokens } from '../utils/loginAuth';
import { useCommonAuthStore } from '../store/loginAuthStore';
import * as loginTypes from '../types';
import '../styles/login.css';

// 详细的组件加载追踪日志
console.log('【LoginView】组件脚本开始执行', { 时间戳: Date.now(), 路径: window.location.pathname });

// 错误捕获处理器
onErrorCaptured((err, instance, info) => {
  console.error('【LoginView】捕获到组件错误:', { 
    错误消息: err.message, 
    组件实例: instance ? '存在' : '不存在',
    错误类型: info,
    堆栈: err.stack 
  });
  
  // 返回false允许错误继续传播
  return false;
});

// 获取当前组件实例
const instance = getCurrentInstance();
console.log('【LoginView】组件实例状态:', {
  实例ID: instance?.uid,
  是否已挂载: instance?.isMounted,
  组件类型: instance?.type.__name || '未知'
});

// 添加系统日志
console.log('【系统日志】========== LoginView 组件加载 ==========');

const router = useRouter();
const route = useRoute();
const authStore = useCommonAuthStore();

console.log('【LoginView】路由和store初始化完成', {
  当前路由: route.fullPath,
  路由名称: route.name,
  authStore可用: !!authStore
});

const loading = ref(false);
const error = ref('');

// 添加详细错误信息相关的状态
const detailedError = ref('');
const showDetailedError = ref(false);
const errorDetails = ref('');
const hasErrorDetails = ref(false);
const showErrorDetails = ref(false);

// 展开/收起错误详情
const toggleErrorDetails = () => {
  try {
    console.log('【系统日志】切换错误详情显示');
    showErrorDetails.value = !showErrorDetails.value;
  } catch (err) {
    console.error('【系统日志】切换错误详情显示失败:', err);
  }
};

// 清除详细错误信息
const clearDetailedError = () => {
  try {
    console.log('【系统日志】清除错误信息');
    showDetailedError.value = false;
    detailedError.value = '';
    errorDetails.value = '';
    hasErrorDetails.value = false;
    showErrorDetails.value = false;
  } catch (err) {
    console.error('【系统日志】清除错误信息失败:', err);
  }
};

/**
 * 处理登录
 */
const handleLogin = async (payload: LoginPayload) => {
  try {
    console.log('【系统日志】开始处理登录请求', { username: payload.username });
    loading.value = true;
    error.value = '';
    clearDetailedError();
  
    console.log('【系统日志】准备发起登录API请求');
    console.log('【系统日志】登录API基础URL:', loginApi.getBaseUrl?.() || '未知');
  
    try {
      // 调用登录API
      const response = await loginApi.login(payload);
      console.log('【系统日志】登录API响应成功');
  
      // 获取token，优先使用tokens对象中的token，兼容不同结构
      let accessToken = '';
      let refreshToken = '';
      
      if (response.tokens && (response.tokens.accessToken || response.tokens.token)) {
        // 新结构：从tokens对象中获取
        accessToken = response.tokens.accessToken || response.tokens.token || '';
        refreshToken = response.tokens.refreshToken || '';
        // 使用统一的token存储机制
        try {
          saveAuthTokens(accessToken, refreshToken);
          // 更新auth store
          authStore.setAuthTokens(accessToken, refreshToken);
          console.log('【系统日志】token保存成功(新结构)');
        } catch (tokenErr) {
          console.error('【系统日志】保存token失败(新结构):', tokenErr);
        }
      } else if (response.token) {
        // 旧结构：直接使用顶层token
        accessToken = response.token;
        // 使用统一的token存储机制
        try {
          saveAccessToken(accessToken);
          // 更新auth store
          authStore.setToken(accessToken);
          console.log('【系统日志】token保存成功(旧结构)');
        } catch (tokenErr) {
          console.error('【系统日志】保存token失败(旧结构):', tokenErr);
        }
      }
  
      // 保存用户信息到store
      if (response.user) {
        try {
          // 转换用户ID为数字格式，兼容store需要
          const userId = typeof response.user.id === 'string' 
            ? parseInt(response.user.id, 10) 
            : response.user.id;
          
          // 确保角色是正确的枚举类型
          const role = response.user.role as UserRole;
          
          const user = {
            ...response.user,
            id: userId, // 确保ID是数字类型
            role, // 使用转换后的角色类型
            createdAt: new Date().toISOString() // 添加缺失的创建时间
          };
          authStore.setUser(user);
          console.log('【系统日志】用户信息保存到store成功');
        } catch (userErr) {
          console.error('【系统日志】保存用户信息失败:', userErr);
        }
      }
  
      try {
        // 保存用户名（可选，用于显示用途）
        localStorage.setItem('username', response.user.username);
    
        // 保存用户角色信息
        const userRole = response.user.role || UserRole.USER;
        setUserRole(userRole);
        console.log('【系统日志】用户角色设置成功:', userRole);
      } catch (storageErr) {
        console.error('【系统日志】保存用户名或角色到本地存储失败:', storageErr);
      }
  
      // 显示成功消息
      ElMessage.success('登录成功！');
  
      // 获取重定向路径
      let redirectPath = route.query.redirect as string;
      if (!redirectPath) {
        // 使用完整URL（包含端口号）跳转到仪表盘
        // 仪表盘服务在5174端口
        const dashboardUrl = 'http://localhost:5177/dashboard/';
        console.log('【系统日志】登录成功，准备跳转到完整URL:', dashboardUrl);
        // 使用window.location直接导航，确保跨端口跳转正确
        window.location.href = dashboardUrl;
        return; // 直接返回，不再执行router.push
      }
  
      // 如果有自定义重定向路径，使用路由跳转
      console.log('【系统日志】登录成功，准备跳转到:', redirectPath);
      router.push(redirectPath);
    } catch (err: any) {
      console.error('【系统日志】登录请求失败:', err);
      
      // 设置主要错误信息
      error.value = err.message || '登录失败，请检查您的账号和密码';
      ElMessage.error(error.value);
      
      // 处理详细错误信息
      try {
        showDetailedError.value = true;
        
        // 尝试提取更详细的错误信息
        let detailedMsg = '';
        
        // 从扩展的错误对象中提取详细信息
        if (err.errorDetails || err.serverStack || err.details) {
          hasErrorDetails.value = true;
          
          // 构建技术细节字符串
          const technicalDetails = {
            message: err.message || '未知错误',
            code: err.errorCode || err.code || 'UNKNOWN',
            name: err.errorName || err.name || 'Error',
            time: err.errorTime || new Date().toISOString(),
            stack: err.serverStack || err.stack || '无堆栈信息'
          };
          
          // 设置详细错误信息
          detailedError.value = `${err.message}`;
          errorDetails.value = JSON.stringify(technicalDetails, null, 2);
          
          // 如果有SQL错误或其他特定错误，添加到详细信息中
          if (err.details && typeof err.details === 'object') {
            if (err.details.sqlMessage) {
              detailedMsg = `数据库错误: ${err.details.sqlMessage}`;
            }
          }
        } else if (err.response && err.response.data) {
          // 从Axios响应中提取错误详情
          hasErrorDetails.value = true;
          const responseData = err.response.data;
          
          detailedError.value = responseData.message || '服务器返回错误';
          errorDetails.value = JSON.stringify(responseData, null, 2);
          
          if (responseData.stack) {
            detailedMsg = `服务器错误: ${responseData.message || '未知错误'}`;
          }
        }
        
        if (detailedMsg) {
          detailedError.value = detailedMsg;
        }
        
        console.log('【系统日志】已设置详细错误信息');
      } catch (errorProcessingErr) {
        console.error('【系统日志】处理错误信息失败:', errorProcessingErr);
      }
    } finally {
      loading.value = false;
      console.log('【系统日志】登录请求处理完成');
    }
  } catch (globalLoginErr) {
    console.error('【系统日志】登录处理全局错误:', globalLoginErr);
    loading.value = false;
    error.value = '登录过程发生未知错误';
    ElMessage.error('系统错误，请稍后重试');
  }
};

// 生命周期钩子
onBeforeMount(() => {
  try {
    console.log('【LoginView】beforeMount 钩子执行', {
      时间戳: Date.now(),
      DOM状态: document.readyState,
      app元素: !!document.getElementById('app')
    });
  } catch (err) {
    console.error('【系统日志】LoginView beforeMount 钩子错误:', err);
  }
});

// 修复移动端滑动问题
onMounted(() => {
  // 阻止整个登录视图的默认触摸行为
  const loginView = document.querySelector('.login-view');
  const loginCard = document.querySelector('.login-card');
  
  if (loginView) {
    loginView.addEventListener('touchmove', (e) => {
      e.preventDefault();
    }, { passive: false });
  }
  
  if (loginCard) {
    loginCard.addEventListener('touchmove', (e) => {
      e.preventDefault();
    }, { passive: false });
  }
  
  // 检查DOM结构
  setTimeout(() => {
    console.log('【LoginView】DOM结构检查 (挂载后200ms)', {
      loginView存在: !!document.querySelector('.login-view'),
      loginCard存在: !!document.querySelector('.login-card'),
      组件元素数量: document.querySelectorAll('.login-view *').length,
      loginForm存在: !!document.querySelector('.login-form')
    });
  }, 200);
});

// 记录脚本加载完成
console.log('【LoginView】组件脚本加载完成', { 时间戳: Date.now() });
</script>

<style lang="scss" scoped>
@use '../styles/LoginView.scss';
</style>
