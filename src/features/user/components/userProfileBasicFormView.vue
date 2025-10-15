<template>
  <div class="profile-basic-form">
    <div v-if="loading" class="loading-container">
      <el-skeleton :rows="6" animated />
    </div>

    <div v-else-if="error" class="error-container">
      <el-alert type="error" :closable="false">
        {{ error }}
      </el-alert>
      <div class="error-actions">
        <el-button @click="$emit('reload')">重试</el-button>
      </div>
    </div>

    <div v-else>
      <ProfileForm
        :profile="profile"
        :loading="loading"
        @update="handleProfileUpdate"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue';
import ProfileForm from './ProfileForm.vue';
import type { UpdateProfileRequest, UserProfile } from '../types';

const props = defineProps({
  profile: {
    type: Object as () => UserProfile | null,
    default: null
  },
  loading: {
    type: Boolean,
    default: false
  },
  error: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['update', 'reload']);

// 处理个人资料更新
const handleProfileUpdate = (data: UpdateProfileRequest) => {
  emit('update', data);
};
</script>

<style lang="scss" scoped>
.profile-basic-form {
  width: 100%;
  
  .loading-container, .error-container {
    padding: 20px 0;
  }
  
  .error-actions {
    margin-top: 20px;
    text-align: center;
  }
}
</style> 