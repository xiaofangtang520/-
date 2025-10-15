<template>
  <div class="default-layout">
    <header class="header">
      <div class="logo">
        <img src="@/assets/images/logo.png" alt="Logo" class="logo-image" />
        <span class="logo-text">登录系统</span>
      </div>
      <el-menu
        mode="horizontal"
        class="top-menu"
        :router="true"
        :default-active="activeMenu"
      >
        <el-menu-item v-for="menu in menuItems" :key="menu.path" :index="menu.path">
          {{ menu.title }}
        </el-menu-item>
      </el-menu>
      <div class="user-menu">
        <div class="user-info" @click="toggleUserDropdown">
          <el-avatar :size="32" :src="userAvatar" />
          <span class="username">{{ username }}</span>
          <el-icon><ArrowDown /></el-icon>
        </div>
      </div>
    </header>
    
    <main class="content">
      <slot></slot>
    </main>
    
    <footer class="footer">
      <p>© {{ currentYear }} 登录系统 版权所有</p>
    </footer>
  </div>
</template>

<script lang="ts">
import { defineComponent, computed, ref } from 'vue';
import { useRoute } from 'vue-router';
import { ArrowDown } from '@element-plus/icons-vue';

export default defineComponent({
  name: 'dashBasicLayout',
  components: {
    ArrowDown
  },
  setup() {
    const route = useRoute();
    const activeMenu = computed(() => route.path);
    const currentYear = new Date().getFullYear();
    
    // 模拟用户数据，实际应用中应从用户状态获取
    const username = ref('用户');
    const userAvatar = ref('');
    
    // 模拟菜单数据，实际应用中应从配置或API获取
    const menuItems = ref([
      { title: '首页', path: '/' },
      { title: '个人中心', path: '/profile' },
      { title: '消息通知', path: '/notifications' }
    ]);
    
    const toggleUserDropdown = () => {
      // 实现用户下拉菜单逻辑
      console.log('Toggle user dropdown');
    };
    
    return {
      activeMenu,
      currentYear,
      username,
      userAvatar,
      menuItems,
      toggleUserDropdown
    };
  }
});
</script>

<style lang="scss" scoped>
@import "@/features/dash/styles/layouts/dashDefaultLayout.scss";
</style> 