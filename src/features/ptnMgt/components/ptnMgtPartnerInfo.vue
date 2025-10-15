<template>
  <div class="partner-info">
    <div class="info-item">
      <span class="label">用户昵称:</span>
      <span class="value">{{ partnerInfo.nickname }}</span>
    </div>
    <div class="info-item">
      <span class="label">合作伙伴编码:</span>
      <span class="value">{{ partnerInfo.code || '未设置' }}</span>
    </div>
    
    <div class="create-app-container">
      <el-button type="primary" class="create-btn" @click="$emit('create')">创建应用</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  partnerInfo: {
    nickname: string;
    code: string;
  }
}>();

defineEmits<{
  (e: 'create'): void
}>();
</script> 