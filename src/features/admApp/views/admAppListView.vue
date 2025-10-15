<template>
  <div class="app-list-view">
    <el-breadcrumb separator="/" style="margin-bottom: 16px;">
      <el-breadcrumb-item to="/admApp/">应用管理</el-breadcrumb-item>
      <el-breadcrumb-item>应用列表</el-breadcrumb-item>
    </el-breadcrumb>
    <el-button type="text" @click="goBack" style="margin-bottom: 8px;">
      <el-icon><ArrowLeft /></el-icon> 返回上一级
    </el-button>
    <div style="color: #409EFF; font-weight: bold;">【AdmAppListView 模板渲染】</div>
    <div class="page-header">
      <h2>应用列表</h2>
      <el-button type="primary" @click="goToCreateApp">
        <el-icon><Plus /></el-icon>新增应用
      </el-button>
    </div>
    
    <div class="search-bar">
      <el-input
        v-model="searchQuery"
        placeholder="搜索应用名称"
        clearable
        class="search-input"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      
      <el-select v-model="categoryFilter" placeholder="应用分类" clearable>
        <el-option label="全部" value="" />
        <el-option v-for="cat in categories" :key="cat" :label="cat" :value="cat" />
      </el-select>
    </div>
    
    <el-table
      v-loading="appStore.isLoading"
      :data="filteredApps"
      stripe
      border
      style="width: 100%"
    >
      <el-table-column prop="app_name" label="应用名称" min-width="120">
        <template #default="{ row }">
          <div class="app-name-cell">
            <el-avatar 
              :size="40" 
              :src="row.app_icon" 
              :alt="row.app_name"
              @error="imgError"
            >
              {{ row.app_name.substring(0, 1) }}
            </el-avatar>
            <span>{{ row.app_name }}</span>
          </div>
        </template>
      </el-table-column>
      
      <el-table-column prop="app_category" label="分类" width="120" />
      
      <el-table-column prop="app_url" label="URL" min-width="150" />
      
      <el-table-column prop="auth_level" label="权限等级" width="100">
        <template #default="{ row }">
          <el-tag :type="getAuthLevelType(row.auth_level)">
            {{ getAuthLevelText(row.auth_level) }}
          </el-tag>
        </template>
      </el-table-column>
      
      <el-table-column prop="is_recommend" label="推荐" width="80">
        <template #default="{ row }">
          <el-tag type="success" v-if="row.is_recommend">是</el-tag>
          <el-tag type="info" v-else>否</el-tag>
        </template>
      </el-table-column>
      
      <el-table-column prop="is_active" label="状态" width="80">
        <template #default="{ row }">
          <el-tag type="success" v-if="row.is_active">启用</el-tag>
          <el-tag type="danger" v-else>禁用</el-tag>
        </template>
      </el-table-column>
      
      <el-table-column label="操作" fixed="right" width="200">
        <template #default="{ row }">
          <el-button-group>
            <el-button size="small" type="primary" @click="viewApp(row)">
              查看
            </el-button>
            <el-button size="small" type="warning" @click="editApp(row)">
              编辑
            </el-button>
            <el-button size="small" type="danger" @click="confirmDeleteApp(row)">
              删除
            </el-button>
          </el-button-group>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, inject, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import { Plus, Search, ArrowLeft } from '@element-plus/icons-vue'
import { useAdmAppStore } from '../store'
import type { AppItem } from '../api'
import { AppService } from '../services'

// 获取store和router
const appStore = inject<ReturnType<typeof useAdmAppStore>>('appStore') || useAdmAppStore()
const router = useRouter()

// 状态
const searchQuery = ref('')
const categoryFilter = ref('')

// 从应用列表中提取所有分类
const categories = computed(() => {
  const cats = new Set(appStore.appList.map(app => app.app_category).filter(Boolean))
  return Array.from(cats)
})

// 根据搜索和筛选获取应用列表
const filteredApps = computed(() => {
  let apps = appStore.appList || []
  console.log('[admAppListView] 计算 filteredApps', { apps, searchQuery: searchQuery.value, categoryFilter: categoryFilter.value })
  
  // 搜索过滤
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    apps = apps.filter(app => 
      app.app_name.toLowerCase().includes(query) || 
      (app.app_desc && app.app_desc.toLowerCase().includes(query))
    )
  }
  
  // 分类过滤
  if (categoryFilter.value) {
    apps = apps.filter(app => app.app_category === categoryFilter.value)
  }
  
  return apps
})

// 获取权限等级对应的文字和样式
const getAuthLevelText = (level: number) => {
  switch (level) {
    case 0: return '公开'
    case 1: return '普通'
    case 2: return '高级'
    case 3: return '管理员'
    default: return `级别${level}`
  }
}

const getAuthLevelType = (level: number) => {
  switch (level) {
    case 0: return ''
    case 1: return 'info'
    case 2: return 'warning'
    case 3: return 'danger'
    default: return 'info'
  }
}

// 图片加载失败处理
const imgError = () => {
  // 使用默认头像或文字作为替代
}

// 路由跳转
const goToCreateApp = () => {
  router.push({ name: 'appCreate' })
}

const viewApp = (app: AppItem) => {
  router.push({ name: 'appDetail', params: { appId: app.app_id } })
}

const editApp = (app: AppItem) => {
  router.push({ 
    name: 'appCreate', 
    query: { mode: 'edit', appId: app.app_id } 
  })
}

// 删除应用
const confirmDeleteApp = (app: AppItem) => {
  ElMessageBox.confirm(
    `确定要删除应用"${app.app_name}"吗？此操作不可恢复！`,
    '删除确认',
    {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await appStore.removeApp(app.app_id)
      ElMessage.success('应用删除成功')
    } catch (error) {
      ElMessage.error('删除失败：' + (error instanceof Error ? error.message : String(error)))
    }
  }).catch(() => {
    // 用户取消删除，不做任何操作
  })
}

const goBack = () => {
  router.push('/admApp/')
}

// 初始化数据
onMounted(async () => {
  console.log('[admAppListView] onMounted 执行，isEmpty:', appStore.isEmpty)
  if (appStore.isEmpty) {
    await appStore.loadAppList()
    console.log('[admAppListView] 应用列表加载完成', appStore.appList)
  }
})
</script>

<style lang="scss">
@import '../styles/admAppList.scss';
</style> 