<template>
  <div 
    class="app-group-section"
    :class="{'target-group-section': isTargetGroup}"
  >
    <div 
      class="group-header compact-group-header" 
      :data-group-id="group.id"
      :class="{'target-group': isTargetGroup}"
    >
      {{ group.name }}
    </div>
    <div 
      class="app-mgt-app-list"
      :class="{'highlight-drop-area': isDragging && isTargetGroup}"
    >
      <slot></slot>
      
      <!-- 添加占位元素，确保容器能撑满整行 -->
      <template v-if="placeholderCount > 0">
        <div class="app-card-placeholder" v-for="n in placeholderCount" :key="`placeholder-${group.id}-${n}`"></div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps } from 'vue';

interface GroupItem {
  id: string;
  name: string;
}

defineProps<{
  group: GroupItem;
  isTargetGroup: boolean;
  isDragging: boolean;
  placeholderCount: number;
}>();
</script>

<style lang="scss" scoped>
@import '../styles/appMgtGroup.scss';
</style> 