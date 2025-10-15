<template>
  <div class="redirect-container">
    <el-result
      icon="info"
      title="您已是合作伙伴"
      sub-title="您可以点击下方按钮前往合作伙伴中心"
    >
      <template #extra>
        <el-button type="primary" @click="goToPartnerCenter">立即前往</el-button>
      </template>
    </el-result>
  </div>
</template>

<script setup lang="ts">
import { defineEmits } from 'vue';

const emit = defineEmits(['navigate']);

const goToPartnerCenter = () => {
  emit('navigate', '/partner-management/applications');
};
</script>

<style lang="scss" scoped>
.redirect-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}
</style> 