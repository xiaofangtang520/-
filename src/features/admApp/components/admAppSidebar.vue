<template>
  <div class="adm-app-sidebar">
    <el-menu
      :default-active="activeMenuItem"
      class="sidebar-menu"
      router
      background-color="#f8f8f8"
      text-color="#333"
      active-text-color="#409EFF"
    >
      <el-menu-item index="/admin/app/list">
        <el-icon><Tickets /></el-icon>
        <span>应用列表</span>
      </el-menu-item>
      
      <el-menu-item index="/admin/app/categories">
        <el-icon><Files /></el-icon>
        <span>应用分类</span>
      </el-menu-item>
      
      <el-menu-item index="/admin/app/auth">
        <el-icon><Key /></el-icon>
        <span>权限管理</span>
      </el-menu-item>
      
      <el-menu-item index="/admin/app/settings">
        <el-icon><Setting /></el-icon>
        <span>系统设置</span>
      </el-menu-item>
    </el-menu>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Tickets, Files, Key, Setting } from '@element-plus/icons-vue'
console.log('[admAppSidebar] setup 执行')

const route = useRoute()
const activeMenuItem = ref('')

// 根据当前路由更新活跃菜单项
const updateActiveMenuItem = () => {
  const path = route.path
  console.log('【侧边栏】设置活跃菜单项:', { 路径: path })
  activeMenuItem.value = path
}

// 监听路由变化
watch(
  () => route.path,
  () => updateActiveMenuItem()
)

// 初始化时设置活跃菜单项
onMounted(() => {
  console.log('[admAppSidebar] onMounted 执行')
  updateActiveMenuItem()
})
</script>

<style lang="scss">
@import '../styles/admAppSidebar.scss';
</style> 