<template>
  <div class="adm-app-header">
    <div class="logo">
      <img src="../../../assets/images/logo.png" alt="Logo" class="logo-img" />
      <h1>应用管理系统</h1>
    </div>
    <div class="user-info">
      <el-dropdown trigger="click">
        <span class="user-dropdown-link">
          <el-avatar :size="32" icon="el-icon-user"></el-avatar>
          <span>管理员</span>
          <el-icon><arrow-down /></el-icon>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item>个人信息</el-dropdown-item>
            <el-dropdown-item>修改密码</el-dropdown-item>
            <el-dropdown-item divided>退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ArrowDown } from '@element-plus/icons-vue'
console.log('[admAppHeader] setup 执行')
</script>

<style lang="scss">
@import '../styles/admAppHeader.scss';
</style> 