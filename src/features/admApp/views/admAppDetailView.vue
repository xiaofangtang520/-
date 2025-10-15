<template>
  <div class="app-detail-view">
    <div class="page-header">
      <el-page-header :icon="ArrowLeft" @back="goBack" title="返回应用列表">
        <template #content>
          <span class="page-title">应用详情</span>
        </template>
      </el-page-header>
    </div>
    
    <el-skeleton :loading="loading" animated>
      <template #template>
        <div class="skeleton-wrapper">
          <el-skeleton-item variant="image" style="width: 100px; height: 100px; margin-right: 20px;" />
          <div style="flex: 1">
            <el-skeleton-item variant="h3" style="width: 40%" />
            <div style="margin: 16px 0">
              <el-skeleton-item variant="text" style="width: 60%" />
              <el-skeleton-item variant="text" style="width: 40%" />
            </div>
            <el-skeleton-item variant="text" style="width: 80%" />
          </div>
        </div>
      </template>
      
      <template #default>
        <el-card v-if="appDetail" class="app-card">
          <div class="app-detail-header">
            <el-avatar :size="100" :src="appDetail.app_icon" fit="contain">
              {{ appDetail.app_name ? appDetail.app_name.substring(0, 1) : 'A' }}
            </el-avatar>
            
            <div class="app-detail-info">
              <h2>{{ appDetail.app_name }}</h2>
              <p class="app-category">
                <el-tag size="small" type="info">{{ appDetail.app_category || '未分类' }}</el-tag>
              </p>
              <p class="app-url">
                <span class="label">访问地址：</span>
                <a :href="appDetail.app_url" target="_blank">{{ appDetail.app_url }}</a>
              </p>
            </div>
            
            <div class="app-actions">
              <el-button-group>
                <el-button type="primary" @click="editApp">
                  <el-icon><Edit /></el-icon>编辑
                </el-button>
                <el-button 
                  :type="appDetail.is_active ? 'danger' : 'success'"
                  @click="toggleStatus"
                >
                  <el-icon v-if="appDetail.is_active"><Close /></el-icon>
                  <el-icon v-else><Check /></el-icon>
                  {{ appDetail.is_active ? '禁用' : '启用' }}
                </el-button>
              </el-button-group>
            </div>
          </div>
          
          <el-divider />
          
          <div class="app-detail-body">
            <h3>应用描述</h3>
            <p class="app-desc">{{ appDetail.app_desc || '暂无描述' }}</p>
            
            <h3>基本信息</h3>
            <el-descriptions :column="2" border>
              <el-descriptions-item label="应用ID">{{ appDetail.app_id }}</el-descriptions-item>
              <el-descriptions-item label="权限等级">
                <el-tag :type="getAuthLevelType(appDetail.auth_level)">
                  {{ getAuthLevelText(appDetail.auth_level) }}
                </el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="推荐应用">
                <el-tag type="success" v-if="appDetail.is_recommend">是</el-tag>
                <el-tag type="info" v-else>否</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="应用状态">
                <el-tag type="success" v-if="appDetail.is_active">启用</el-tag>
                <el-tag type="danger" v-else>禁用</el-tag>
              </el-descriptions-item>
              <el-descriptions-item label="创建时间">{{ formatDate(appDetail.created_at) }}</el-descriptions-item>
              <el-descriptions-item label="更新时间">{{ formatDate(appDetail.updated_at) }}</el-descriptions-item>
            </el-descriptions>
          </div>
        </el-card>
        
        <el-result
          v-else
          icon="warning"
          title="未找到应用"
          sub-title="找不到相关应用信息，应用可能已被删除或您没有权限查看"
        >
          <template #extra>
            <el-button type="primary" @click="goBack">返回应用列表</el-button>
          </template>
        </el-result>
      </template>
    </el-skeleton>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, inject } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Edit, Close, Check } from '@element-plus/icons-vue'
import { useAdmAppStore } from '../store'
import { getAppDetail, updateApp } from '../api'
import type { AppItem } from '../api'
import { AppService } from '../services'

const route = useRoute()
const router = useRouter()
const appStore = inject<ReturnType<typeof useAdmAppStore>>('appStore') || useAdmAppStore()

const loading = ref(true)
const appDetail = ref<AppItem | null>(null)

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

// 格式化日期
const formatDate = (dateStr?: string) => {
  if (!dateStr) return '未知'
  const date = new Date(dateStr)
  return date.toLocaleString()
}

// 获取应用详情
const fetchAppDetail = async () => {
  const appId = route.params.appId as string
  if (!appId) {
    ElMessage.error('未提供应用ID')
    goBack()
    return
  }
  
  loading.value = true
  
  try {
    appDetail.value = await AppService.getAppDetail(appId)
  } catch (error) {
    ElMessage.error('获取应用详情失败：' + (error instanceof Error ? error.message : String(error)))
    appDetail.value = null
  } finally {
    loading.value = false
  }
}

// 返回应用列表
const goBack = () => {
  router.push({ name: 'appList' })
}

// 编辑应用
const editApp = () => {
  if (!appDetail.value) return
  
  router.push({ 
    name: 'appCreate', 
    query: { mode: 'edit', appId: appDetail.value.app_id } 
  })
}

// 切换应用状态
const toggleStatus = async () => {
  if (!appDetail.value) return
  
  try {
    const newStatus = !appDetail.value.is_active
    await AppService.toggleAppStatus(appDetail.value.app_id, newStatus)
    appDetail.value.is_active = newStatus
    ElMessage.success(`应用已${newStatus ? '启用' : '禁用'}`)
  } catch (error) {
    ElMessage.error('更新应用状态失败：' + (error instanceof Error ? error.message : String(error)))
  }
}

onMounted(fetchAppDetail)
</script>

<style lang="scss">
@import '../styles/admAppDetail.scss';
</style> 