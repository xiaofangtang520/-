<template>
  <admin-layout>
    <template #default>
      <div class="admin-users-layout">
        <div class="admin-users-header">
          <h1>用户管理</h1>
        </div>
        <div class="admin-users-content">
          <slot></slot>
        </div>
      </div>
    </template>
  </admin-layout>
</template>

<script setup lang="ts">
import AdminLayout from '@/features/admin/components/AdminLayout.vue';
</script>

<style scoped>
.admin-users-layout {
  width: 100%;
}

.admin-users-header {
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.admin-users-content {
  background-color: #fff;
  padding: 24px;
  border-radius: 4px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}
</style> 