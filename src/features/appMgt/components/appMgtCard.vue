<template>
  <div 
    class="app-mgt-app-card"
    :class="{'being-dragged': isDragged}"
    @touchstart="handleTouchStart"
    @touchmove="handleTouchMove"
    @touchend="handleTouchEnd"
    @touchcancel="handleTouchCancel"
    @mousedown="handleMouseDown"
    @pointerdown="handlePointerDown"
    @click="handleClick"
  >
    <div class="app-icon" :style="{backgroundColor: app.color}">
      <span>{{app.icon}}</span>
    </div>
    <div class="app-name">{{app.name}}</div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue';

interface AppItem {
  id: string;
  name: string;
  icon: string;
  group: string;
  color?: string;
}

const props = defineProps<{
  app: AppItem;
  isDragged: boolean;
}>();

const emit = defineEmits([
  'touchStart', 
  'touchMove', 
  'touchEnd', 
  'touchCancel', 
  'mouseDown', 
  'pointerDown', 
  'click'
]);

// 触摸事件处理
function handleTouchStart(event: TouchEvent) {
  const element = event.currentTarget as HTMLElement;
  emit('touchStart', props.app, event, element);
}

function handleTouchMove(event: TouchEvent) {
  emit('touchMove', event);
}

function handleTouchEnd(event: TouchEvent) {
  emit('touchEnd', event);
}

function handleTouchCancel() {
  emit('touchCancel');
}

// 鼠标事件处理
function handleMouseDown(event: MouseEvent) {
  const element = event.currentTarget as HTMLElement;
  emit('mouseDown', props.app, event, element);
}

// 指针事件处理
function handlePointerDown(event: PointerEvent) {
  const element = event.currentTarget as HTMLElement;
  emit('pointerDown', props.app, event, element);
}

// 点击事件处理
function handleClick(event: Event) {
  emit('click', props.app, event);
}
</script>

<style lang="scss" scoped>
@import '../styles/appMgtCard.scss';
</style> 