<template>
  <div v-if="visible" class="delete-zone" :class="{'active': isActive}">
    <div class="delete-icon">🗑️</div>
    <div class="delete-text">拖入此处删除应用</div>
  </div>
</template>

<script setup lang="ts">
import { defineProps } from 'vue';

defineProps<{
  visible: boolean;
  isActive: boolean;
}>();
</script>

<style lang="scss" scoped>
@import '../styles/appMgtDeleteZone.scss';
</style> 