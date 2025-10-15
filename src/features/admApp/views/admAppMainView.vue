<template>
  <div class="dashboard-view">
    <div class="app-grid">
      <div class="app-item" @click="navigateTo('admin/app/list')">
        <div class="app-icon invite-icon">
          <el-icon><Document /></el-icon>
        </div>
        <div class="app-name">应用列表</div>
      </div>
      <div class="app-item" @click="navigateTo('admin/app/category')">
        <div class="app-icon profile-icon">
          <el-icon><Setting /></el-icon>
        </div>
        <div class="app-name">应用分类</div>
      </div>
      <div class="app-item" @click="navigateTo('admin/app/permission')">
        <div class="app-icon notice-icon">
          <el-icon><Bell /></el-icon>
        </div>
        <div class="app-name">权限管理</div>
      </div>
      <div class="app-item" @click="navigateTo('admin/app/setting')">
        <div class="app-icon auth-partner-icon">
          <el-icon><Link /></el-icon>
        </div>
        <div class="app-name">系统设置</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { Document, Setting, Bell, Link } from '@element-plus/icons-vue'
const router = useRouter()
const navigateTo = (path: string) => {
  router.push('/' + path)
}
</script>

<style lang="scss" scoped>
@use '../styles/admAppDashboard.scss' as *;
</style> 