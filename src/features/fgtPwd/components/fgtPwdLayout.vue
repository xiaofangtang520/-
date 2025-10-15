<template>
  <div class="forgot-password-layout">
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
// 忘记密码页面布局组件
</script>

<style lang="scss" scoped>
.forgot-password-layout {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #3a7bd5 0%, #6a5acd 100%);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: -10%;
    left: -10%;
    width: 120%;
    height: 120%;
    background: radial-gradient(circle, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 70%);
    z-index: 0;
  }
}
</style> 