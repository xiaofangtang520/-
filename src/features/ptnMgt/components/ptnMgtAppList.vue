<template>
  <div class="app-list-container">
    <!-- 加载中状态 -->
    <el-skeleton :loading="loading" animated :count="3" v-if="loading">
      <template #template>
        <div style="padding: 20px;">
          <el-skeleton-item variant="p" style="width: 100%; height: 40px;" />
          <el-skeleton-item variant="p" style="width: 90%; height: 40px; margin-top: 10px;" />
          <el-skeleton-item variant="p" style="width: 95%; height: 40px; margin-top: 10px;" />
        </div>
      </template>
    </el-skeleton>

    <!-- 错误状态 -->
    <el-alert
      v-if="apiError"
      title="加载应用数据失败，请刷新页面重试"
      type="error"
      show-icon
    >
      <template #default>
        <div>
          <p>可能原因:</p>
          <ul>
            <li>您的合作伙伴身份验证失败</li>
            <li>服务器临时错误</li>
            <li>网络连接问题</li>
          </ul>
          <el-button type="primary" size="small" @click="$emit('refresh')">刷新页面</el-button>
          <el-button type="info" size="small" @click="$emit('goToApply')">返回申请页面</el-button>
        </div>
      </template>
    </el-alert>

    <!-- 空数据状态 -->
    <el-empty 
      v-if="!loading && !apiError && applications.length === 0" 
      description="暂无应用"
    >
      <el-button type="primary" @click="$emit('create')">创建第一个应用</el-button>
    </el-empty>

    <!-- 应用列表 -->
    <el-table 
      v-if="!loading && !apiError && applications.length > 0" 
      :data="applications" 
      class="app-table"
    >
      <el-table-column prop="name" label="应用名称" />
      <el-table-column prop="appId" label="APPID" />
      <el-table-column prop="createdAt" label="创建时间" />
      <el-table-column prop="status" label="审核状态">
        <template #default="scope">
          {{ getStatusText(scope.row.status) }}
        </template>
      </el-table-column>
      <el-table-column label="操作">
        <template #default="scope">
          <el-button 
            type="primary" 
            size="small" 
            class="enter-btn"
            :disabled="scope.row.status !== 'APPROVED'"
          >进入</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  applications: Array<{
    id: string;
    name: string;
    appId: string;
    appType: string;
    createdAt: string;
    status: string;
  }>;
  loading: boolean;
  apiError: boolean;
}>();

defineEmits<{
  (e: 'refresh'): void;
  (e: 'create'): void;
  (e: 'goToApply'): void;
}>();

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    'PENDING': '审核中',
    'APPROVED': '已通过',
    'REJECTED': '已拒绝'
  };
  return statusMap[status] || status;
};
</script> 