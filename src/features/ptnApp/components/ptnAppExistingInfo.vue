<template>
  <div class="redirect-container">
    <el-result
      icon="info"
      title="您有进行中的申请"
      sub-title="您可以点击下方按钮查看申请状态"
    >
      <template #extra>
        <el-button type="primary" @click="goToApplicationStatus">查看申请状态</el-button>
      </template>
    </el-result>
  </div>
</template>

<script setup lang="ts">
import { defineEmits } from 'vue';

const emit = defineEmits(['navigate']);

const goToApplicationStatus = () => {
  emit('navigate', '/partner-status');
};
</script>

<style lang="scss" scoped>
.redirect-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}
</style> 