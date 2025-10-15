<template>
  <div class="notices-view">
    <div class="page-header">
      <div class="header-content">
        <div class="back-button-container">
          <el-button class="back-button" text @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
          <h1>系统通知</h1>
        </div>
      </div>
    </div>

    <div class="notices-container">
      <div v-if="noticeStore.loading" class="loading-container">
        <el-skeleton :rows="8" animated />
      </div>

      <div v-else-if="noticeStore.error" class="error-container">
        <el-result
          icon="warning"
          title="通知加载失败"
          sub-title="系统通知暂时不可用，请稍后刷新页面"
        >
          <template #extra>
            <el-button type="primary" @click="fetchNotices" :loading="noticeStore.loading">刷新</el-button>
          </template>
        </el-result>
      </div>

      <div v-else-if="!notices.length" class="empty-container">
        <el-empty description="暂无系统通知" />
      </div>

      <div v-else class="notice-list">
        <el-timeline>
          <el-timeline-item
            v-for="notice in notices"
            :key="notice.id"
            :type="getNoticeTimelineType(notice.type)"
            :timestamp="formatDate(notice.createTime)"
            :hollow="notice.isRead"
            :size="notice.isRead ? 'normal' : 'large'"
          >
            <el-card 
              :class="notice.isRead ? 'read-notice' : 'unread-notice'"
              :body-style="{ padding: '16px' }"
            >
              <div class="notice-header" @click="toggleNotice(notice)">
                <div class="title-container">
                  <el-tag v-if="!notice.isRead" size="small" type="danger" class="unread-tag">未读</el-tag>
                  <h4 class="notice-title" :class="{ unread: !notice.isRead }">
                    {{ notice.title }}
                  </h4>
                </div>
                <div class="notice-actions">
                  <span class="notice-time">{{ formatDate(notice.createTime) }}</span>
                  <el-icon class="expand-icon" :class="{ 'is-expanded': expandedNotices[notice.id] }">
                    <ArrowDown />
                  </el-icon>
                </div>
              </div>
              <div v-if="expandedNotices[notice.id]" class="notice-content" v-html="notice.content"></div>
            </el-card>
          </el-timeline-item>
        </el-timeline>

        <div class="pagination-container">
          <el-pagination
            v-model:current-page="page"
            v-model:page-size="limit"
            :page-sizes="[10, 20, 50]"
            layout="total, sizes, prev, pager, next"
            :total="total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { ArrowLeft, ArrowDown } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { noticesApi } from '../api/notices-api';
import type { SystemNotice } from '../types';
import { useNoticesStore } from '../store/notices-store';
import { getRelativeTime } from '../utils/date-utils';

const router = useRouter();
const noticeStore = useNoticesStore();
const page = ref(1);
const limit = ref(10);
// 跟踪展开的通知
const expandedNotices = reactive<Record<string, boolean>>({});
// 正在标记已读的通知ID列表
const markingAsReadIds = reactive<Set<string>>(new Set());

// 从store获取数据
const notices = computed(() => noticeStore.sortedNotices);
const total = computed(() => noticeStore.total);

// 格式化日期
const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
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

// 获取时间线项目类型
const getNoticeTimelineType = (type: string): string => {
  const typeMap: Record<string, string> = {
    'system': 'primary',
    'update': 'success',
    'maintenance': 'info',
    'alert': 'danger',
    'info': 'warning'
  };

  return typeMap[type] || 'primary';
};

// 切换通知的展开/收起状态
const toggleNotice = async (notice: SystemNotice) => {
  const isExpanding = !expandedNotices[notice.id];
  expandedNotices[notice.id] = isExpanding;
  
  // 如果展开了通知且该通知未读，则立即标记为已读
  if (isExpanding && !notice.isRead) {
    // 防止重复操作
    if (markingAsReadIds.has(notice.id)) return;
    
    markingAsReadIds.add(notice.id);
    
    try {
      // 使用store方法，会自动更新store中的状态
      await noticeStore.markAsRead(notice.id);
      console.log(`通知 ${notice.id} 已成功标记为已读`);
    } catch (err) {
      console.error('标记通知为已读失败:', err);
    } finally {
      markingAsReadIds.delete(notice.id);
    }
  }
};

// 返回首页
const goBack = () => {
  router.push('/dashboard');
};

// 获取通知列表
const fetchNotices = async () => {
  try {
    await noticeStore.loadNotices(page.value, limit.value);
  } catch (err) {
    ElMessage.error('获取通知列表失败，请稍后重试');
  }
};

// 处理每页条数变化
const handleSizeChange = (val: number) => {
  limit.value = val;
  fetchNotices();
};

// 处理页码变化
const handleCurrentChange = (val: number) => {
  page.value = val;
  fetchNotices();
};

// 页面加载时获取数据
onMounted(() => {
  fetchNotices();
});
</script>

<style src="../styles/notices-view.scss" lang="scss" scoped>
// 以下是追加的内部样式
.notice-header {
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title-container {
  display: flex;
  align-items: center;
  flex: 1;
}

.unread-tag {
  margin-right: 8px;
  padding: 0 8px;
  height: 22px;
  line-height: 20px;
  font-weight: bold;
}

.notice-title {
  margin: 0;
  font-size: 16px;
  color: #303133;
  
  &.unread {
    font-weight: 600;
    color: #000000;
  }
}

.notice-actions {
  display: flex;
  align-items: center;
}

.notice-time {
  font-size: 14px;
  color: #909399;
  margin-right: 10px;
}

.expand-icon {
  transition: transform 0.3s;
  font-size: 18px;
  color: #409EFF;
}

.expand-icon.is-expanded {
  transform: rotate(180deg);
}

.notice-content {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
  font-size: 15px;
  line-height: 1.6;
  color: #606266;
}

.unread-notice {
  background-color: #f0f9ff;
  border-left: 3px solid #409EFF;
}

.read-notice {
  background-color: white;
  opacity: 0.9;
}
</style>
