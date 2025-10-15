<template>
  <div class="success-container">
    <el-result
      icon="success"
      title="申请提交成功"
      sub-title="您的合作伙伴申请已提交成功，正在等待审核"
    >
      <template #extra>
        <el-button type="primary" @click="goToApplicationStatus">查看申请状态</el-button>
        <el-button @click="goBack">返回首页</el-button>
      </template>
    </el-result>
  </div>
</template>

<script setup lang="ts">
import { defineEmits } from 'vue';

const emit = defineEmits(['navigate', 'back']);

const goToApplicationStatus = () => {
  emit('navigate', '/partner-status');
};

const goBack = () => {
  emit('back');
};
</script>

<style lang="scss" scoped>
.success-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}
</style> 