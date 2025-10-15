<template>
  <div class="system-notices">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>系统公告</span>
          <div class="header-actions">
            <el-button 
              v-if="hasUnreadNotices" 
              link 
              @click="markAllAsRead"
              :loading="isMarkingAllRead"
            >
              全部标为已读
            </el-button>
          </div>
        </div>
      </template>

      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="5" animated />
      </div>
      
      <div v-else-if="error" class="error-container">
        <el-result
          icon="warning"
          title="公告加载失败"
          sub-title="系统通知暂时不可用，请稍后刷新页面"
        >
          <template #extra>
            <el-button type="primary" @click="reloadNotices" :loading="isReloading">刷新</el-button>
          </template>
        </el-result>
      </div>
      
      <div v-else-if="!notices?.length" class="empty-container">
        <el-empty description="暂无系统公告" />
      </div>
      
      <div v-else class="notice-list">
        <el-collapse accordion>
          <el-collapse-item 
            v-for="notice in notices" 
            :key="notice.id" 
            :name="notice.id"
            @change="onNoticeExpanded($event, notice)"
          >
            <template #title>
              <div class="notice-title">
                <el-badge v-if="!notice.isRead" is-dot type="danger" />
                <span :class="{ 'unread': !notice.isRead }">{{ notice.title }}</span>
                <span class="notice-time">{{ formatDate(notice.createdAt) }}</span>
              </div>
            </template>
            
            <div class="notice-content" v-html="notice.content"></div>
            
            <div class="notice-footer">
              <el-tag size="small" :type="getNoticeTagType(notice.type)">
                {{ getNoticeTypeName(notice.type) }}
              </el-tag>
            </div>
          </el-collapse-item>
        </el-collapse>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useDashboardStore } from '../store/dashboard-store';
import type { SystemNotice } from '../types';

const props = defineProps<{
  notices?: SystemNotice[];
  loading?: boolean;
  error?: string | null;
}>();

const dashboardStore = useDashboardStore();
const isMarkingAllRead = ref(false);
const isReloading = ref(false);

// 计算是否有未读通知
const hasUnreadNotices = computed(() => {
  return props.notices?.some(notice => !notice.isRead) || false;
});

// 格式化日期
const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      return `今天 ${hours}:${minutes}`;
    } else if (diffDays === 1) {
      return '昨天';
    } else if (diffDays < 7) {
      return `${diffDays}天前`;
    } else {
      return date.toLocaleDateString();
    }
  } catch (err) {
    return '未知日期';
  }
};

// 获取通知类型名称
const getNoticeTypeName = (type: string): string => {
  const typeMap: Record<string, string> = {
    'system': '系统',
    'update': '更新',
    'maintenance': '维护',
    'alert': '警告',
    'info': '信息'
  };
  
  return typeMap[type] || '其他';
};

// 获取通知类型对应的标签样式
const getNoticeTagType = (type: string): string => {
  const typeMap: Record<string, string> = {
    'system': '',
    'update': 'success',
    'maintenance': 'info',
    'alert': 'danger',
    'info': 'warning'
  };
  
  return typeMap[type] || '';
};

// 当通知展开时标记为已读
const onNoticeExpanded = (expanded: boolean, notice: SystemNotice) => {
  if (expanded && !notice.isRead) {
    dashboardStore.markNoticeAsRead(notice.id);
  }
};

// 标记所有通知为已读
const markAllAsRead = async () => {
  isMarkingAllRead.value = true;
  try {
    await dashboardStore.markAllNoticesAsRead();
  } finally {
    isMarkingAllRead.value = false;
  }
};

// 重新加载通知
const reloadNotices = async () => {
  isReloading.value = true;
  try {
    await dashboardStore.reloadNotices();
  } finally {
    isReloading.value = false;
  }
};
</script>

<style scoped lang="scss">
.system-notices {
  width: 100%;
  box-sizing: border-box;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  
  span {
    font-size: 16px;
    font-weight: 500;
    color: var(--color-text-primary);
  }
}

.loading-container,
.error-container,
.empty-container {
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.notice-list {
  max-height: 500px;
  overflow-y: auto;
}

.notice-title {
  display: flex;
  align-items: center;
  gap: 8px;
  
  .unread {
    font-weight: 600;
  }
  
  .notice-time {
    margin-left: auto;
    font-size: 0.75rem;
    color: var(--color-text-secondary);
  }
}

.notice-content {
  margin: 1rem 0;
  line-height: 1.6;
}

.notice-footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 0.5rem;
}
</style> 