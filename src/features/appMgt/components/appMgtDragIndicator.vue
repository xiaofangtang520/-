<template>
  <div 
    v-if="visible" 
    class="drag-icon"
    :style="{
      left: `${position.x}px`,
      top: `${position.y}px`
    }"
  >
    <div class="app-icon" :style="{backgroundColor: color}">
      <span>{{icon}}</span>
    </div>
    <div class="drag-icon-shadow"></div>
  </div>
</template>

<script setup lang="ts">
import { defineProps } from 'vue';

interface Position {
  x: number;
  y: number;
}

defineProps<{
  visible: boolean;
  position: Position;
  icon: string;
  color?: string;
}>();
</script>

<style lang="scss" scoped>
@import '../styles/appMgtDragIndicator.scss';
</style> 