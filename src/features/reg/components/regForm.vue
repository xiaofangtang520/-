<template>
  <form @submit.prevent="handleSubmit" class="register-form">
    <div class="form-group">
      <label for="username">用户名</label>
      <div class="input-container">
        <el-input
          v-model="form.username"
          placeholder="请输入用户名"
          :prefix-icon="User"
          :disabled="loading"
          autocomplete="username"
        />
      </div>
      <div v-if="errors.username" class="error-message">{{ errors.username }}</div>
    </div>

    <div class="form-group">
      <label for="email">邮箱</label>
      <div class="input-container">
        <el-input
          v-model="form.email"
          placeholder="请输入邮箱"
          :prefix-icon="Message"
          :disabled="loading"
          autocomplete="email"
        />
      </div>
      <div v-if="errors.email" class="error-message">{{ errors.email }}</div>
    </div>

    <div class="form-group">
      <label for="password">密码</label>
      <div class="input-container">
        <el-input
          v-model="form.password"
          type="password"
          placeholder="请输入密码"
          :prefix-icon="Lock"
          :disabled="loading"
          show-password
          autocomplete="new-password"
        />
      </div>
      <div v-if="errors.password" class="error-message">{{ errors.password }}</div>
    </div>

    <div class="form-group">
      <label for="confirmPassword">确认密码</label>
      <div class="input-container">
        <el-input
          v-model="form.confirmPassword"
          type="password"
          placeholder="请再次输入密码"
          :prefix-icon="Lock"
          :disabled="loading"
          show-password
          autocomplete="new-password"
        />
      </div>
      <div v-if="errors.confirmPassword" class="error-message">{{ errors.confirmPassword }}</div>
    </div>

    <div class="form-group" v-if="needInviteCode">
      <label for="inviteCode">邀请码 <span v-if="defaultInviteCode" class="auto-filled">(已自动填写)</span></label>
      <div class="input-container">
        <el-input
          v-model="form.inviteCode"
          placeholder="请输入邀请码"
          :prefix-icon="Key"
          :disabled="loading || !!defaultInviteCode"
        >
          <template #append v-if="defaultInviteCode">
            <div class="invite-code-display">已验证</div>
          </template>
        </el-input>
      </div>
      <div v-if="errors.inviteCode" class="error-message">{{ errors.inviteCode }}</div>
      <div v-else-if="defaultInviteCode" class="info-message">邀请码: {{ defaultInviteCode }}</div>
    </div>

    <div class="form-options">
      <el-checkbox v-model="form.agreeTerms" :disabled="loading">
        我已阅读并同意
        <a href="#" target="_blank">用户协议</a>
        和
        <a href="#" target="_blank">隐私政策</a>
      </el-checkbox>
    </div>

    <el-button
      type="primary"
      native-type="submit"
      :loading="loading"
      :disabled="isButtonDisabled"
      class="submit-button"
    >
      {{ submitButtonText }}
    </el-button>

    <!-- 增强错误信息显示 -->
    <div v-if="error" class="form-error-container">
      <div class="form-error">
        <el-icon><CircleClose /></el-icon>
        <span>{{ error }}</span>
      </div>
    </div>
  </form>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue';
import type { RegisterPayload } from '../types';
import { ElMessage } from 'element-plus';
import { User, Message, Lock, Key, CircleClose } from '@element-plus/icons-vue';
import http from '@/features/login/api/axios-config';

// 接收属性
const props = defineProps<{
  loading?: boolean;
  error?: string;
  disabled?: boolean;
  needInviteCode?: boolean;
  defaultInviteCode?: string;
  submitButtonText?: string;
}>();

// 定义事件
const emit = defineEmits<{
  (e: 'submit', payload: RegisterPayload): void;
}>();

// 表单数据
const form = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  inviteCode: '',
  agreeTerms: false
});

// 表单错误
const errors = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  inviteCode: ''
});

// 监听邀请码变化
watch(() => props.defaultInviteCode, (newValue) => {
  if (newValue) {
    form.inviteCode = newValue;
    console.log('设置表单邀请码:', newValue);
  }
}, { immediate: true });

// 确保组件挂载后邀请码正确设置
onMounted(() => {
  if (props.defaultInviteCode) {
    form.inviteCode = props.defaultInviteCode;
    console.log('组件挂载后设置邀请码:', props.defaultInviteCode);
  }
});

// 验证表单
const validateForm = () => {
  let valid = true;

  // 重置错误
  Object.keys(errors).forEach(key => {
    errors[key as keyof typeof errors] = '';
  });

  // 验证用户名
  if (!form.username.trim()) {
    errors.username = '请输入用户名';
    valid = false;
  } else if (form.username.length < 6 || form.username.length > 20) {
    errors.username = '用户名长度必须在6-20位之间';
    valid = false;
  } else if (!/^[a-zA-Z0-9@._-]+$/.test(form.username)) {
    errors.username = '用户名只能包含字母、数字和@._-等符号';
    valid = false;
  }

  // 验证邮箱
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!form.email.trim()) {
    errors.email = '请输入邮箱';
    valid = false;
  } else if (!emailRegex.test(form.email.trim())) {
    errors.email = '请输入有效的邮箱地址';
    valid = false;
  }

  // 验证密码
  if (!form.password) {
    errors.password = '请输入密码';
    valid = false;
  } else if (form.password.length < 8) {
    errors.password = '密码长度不能少于8位';
    valid = false;
  }

  // 验证确认密码
  if (!form.confirmPassword) {
    errors.confirmPassword = '请确认密码';
    valid = false;
  } else if (form.confirmPassword !== form.password) {
    errors.confirmPassword = '两次输入的密码不一致';
    valid = false;
  }

  // 验证邀请码
  if (props.needInviteCode && !form.inviteCode.trim()) {
    errors.inviteCode = '请输入邀请码';
    valid = false;
  }

  // 验证用户协议
  if (!form.agreeTerms) {
    ElMessage.warning('请阅读并同意用户协议和隐私政策');
    valid = false;
  }

  return valid;
};

// 表单有效性
const isValid = computed(() => {
  return !!form.username.trim() &&
         !!form.email.trim() &&
         !!form.password &&
         !!form.confirmPassword &&
         form.password === form.confirmPassword &&
         form.agreeTerms &&
         (!props.needInviteCode || !!form.inviteCode.trim());
});

// 提交按钮文字
const submitButtonText = computed(() => {
  return props.submitButtonText || '注册';
});

// 按钮是否禁用
const isButtonDisabled = computed(() => {
  return !isValid.value || props.loading || props.disabled;
});

// 提交表单
const handleSubmit = () => {
  if (!validateForm() || props.disabled) {
    return;
  }

  emit('submit', {
    username: form.username.trim(),
    email: form.email.trim(),
    password: form.password,
    confirmPassword: form.confirmPassword,
    inviteCode: form.inviteCode.trim()
  });
};
</script>

<style src="../styles/RegisterForm.scss" lang="scss" scoped></style>
