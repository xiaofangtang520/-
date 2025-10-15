<template>
  <div class="app-header">
    <div class="back-button">
      <el-button :icon="ArrowLeft" text @click="navigateBack"></el-button>
    </div>
    <div class="title">应用管理</div>
  </div>
</template>

<script setup lang="ts">
import { ArrowLeft } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';

const router = useRouter();

// 返回上一页
const navigateBack = () => {
  console.log('【应用管理组件】返回按钮点击');
  router.back();
};
</script> 