<template>
  <div class="invitation-record-list">
    <!-- 完全重构表格头部布局 -->
    <div class="list-header">
      <h3 class="list-title">邀请记录列表</h3>
      
      <!-- 搜索框移到右侧并更改样式 -->
      <div class="search-box">
        <el-input
          v-model="searchKeyword"
          placeholder="搜索被邀请人"
          clearable
          @input="handleSearch"
          style="width: 240px;"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </div>
    </div>
    
    <!-- 表格内容与头部分离 -->
    <div class="table-content">
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="5" animated />
      </div>
      
      <div v-else-if="error" class="error-container">
        <el-alert type="error" :closable="false">
          {{ error }}
        </el-alert>
        <div class="error-actions">
          <el-button @click="$emit('reload')">重试</el-button>
        </div>
      </div>
      
      <div v-else-if="!filteredRecords.length" class="empty-container">
        <el-empty description="暂无邀请记录" />
      </div>
      
      <div v-else>
        <!-- 桌面端表格视图 -->
        <div class="desktop-view">
          <el-table
            :data="displayedRecords"
            border
            stripe
            style="width: 100%"
            :default-sort="{ prop: 'registeredAt', order: 'descending' }"
          >
            <el-table-column prop="inviteeName" label="昵称" min-width="150">
              <template #default="{ row }">
                <div>
                  {{ row.inviteeName }}
                </div>
              </template>
            </el-table-column>
            
            <el-table-column prop="registeredAt" label="注册时间" min-width="180" sortable>
              <template #default="{ row }">
                {{ formatDate(row.registeredAt) }}
              </template>
            </el-table-column>
            
            <el-table-column prop="deviceInfo" label="注册环境" min-width="180">
              <template #default="{ row }">
                <div>
                  <span 
                    class="device-tag" 
                    :class="getDeviceTagClass(row.deviceInfo)"
                  >
                    {{ parseDeviceType(row.deviceInfo) }}
                  </span>
                  <el-tooltip
                    :content="row.deviceInfo || '未知设备'" 
                    placement="top" 
                    :hide-after="3000"
                    effect="dark"
                  >
                    <el-button 
                      v-if="row.deviceInfo" 
                      type="primary" 
                      link
                      size="small"
                      @click="showDeviceDetails(row)"
                    >
                      详情
                    </el-button>
                  </el-tooltip>
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
        
        <!-- 移动端卡片视图 -->
        <div class="mobile-view">
          <div v-for="(row, index) in displayedRecords" :key="index" class="record-card">
            <div class="record-field">
              <div class="field-label">昵称:</div>
              <div class="field-value">{{ row.inviteeName }}</div>
            </div>
            
            <div class="record-field">
              <div class="field-label">注册时间:</div>
              <div class="field-value">{{ formatDate(row.registeredAt) }}</div>
            </div>
            
            <div class="record-field">
              <div class="field-label">注册环境:</div>
              <div class="field-value device-info">
                <span 
                  class="device-tag" 
                  :class="getDeviceTagClass(row.deviceInfo)"
                >
                  {{ parseDeviceType(row.deviceInfo) }}
                </span>
                <el-button 
                  v-if="row.deviceInfo" 
                  type="primary" 
                  link
                  size="small"
                  @click="showDeviceDetails(row)"
                >
                  详情
                </el-button>
              </div>
            </div>
          </div>
        </div>
        
        <div class="pagination-container">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="filteredRecords.length"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :pager-count="5"
            prev-text="上一页"
            next-text="下一页"
            :popper-props="{
              popperClass: 'custom-pagination-dropdown'
            }"
          />
        </div>
      </div>
    </div>
    
    <!-- 发送提醒对话框 -->
    <el-dialog
      v-model="reminderDialogVisible"
      title="发送邀请提醒"
      width="500px"
    >
      <div v-if="selectedRecord" class="reminder-content">
        <p>您即将向 <strong>{{ selectedRecord.inviteeEmail }}</strong> 发送邀请提醒。</p>
        
        <el-form :model="reminderForm" label-width="80px">
          <el-form-item label="邮件标题">
            <el-input v-model="reminderForm.subject" />
          </el-form-item>
          
          <el-form-item label="邮件内容">
            <el-input 
              v-model="reminderForm.content" 
              type="textarea" 
              :rows="5"
            />
          </el-form-item>
        </el-form>
      </div>
      
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="reminderDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSendReminder">发送提醒</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 添加设备详情对话框 -->
    <el-dialog
      v-model="deviceDetailsVisible"
      title="设备详情"
      width="500px"
    >
      <div v-if="selectedDevice" class="device-details">
        <el-descriptions border>
          <el-descriptions-item label="设备信息" :span="3">
            <div class="device-info-text">{{ selectedDevice }}</div>
          </el-descriptions-item>
          <!-- 可以根据实际格式解析显示更多详细信息 -->
        </el-descriptions>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, reactive } from 'vue';
import { ElMessage } from 'element-plus';
import { Search } from '@element-plus/icons-vue';
import type { InvitationRecord } from '../types';

// 组件属性
const props = defineProps<{
  records: InvitationRecord[];
  loading?: boolean;
  error?: string | null;
}>();

// 组件事件
const emit = defineEmits<{
  (e: 'reload'): void;
}>();

// 分页状态
const currentPage = ref(1);
const pageSize = ref(10);

// 搜索关键词
const searchKeyword = ref('');

// 提醒对话框状态
const reminderDialogVisible = ref(false);
const selectedRecord = ref<InvitationRecord | null>(null);

// 提醒表单数据
const reminderForm = reactive({
  subject: '邀请提醒：请完成您的注册',
  content: '您好，\n\n我之前向您发送了注册邀请。请使用邀请码完成注册以获取完整功能。\n\n如有任何问题，请随时与我联系。\n\n谢谢！'
});

// 根据搜索关键词筛选邀请记录
const filteredRecords = computed(() => {
  let result = [...props.records];
  
  // 只根据搜索关键词筛选
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase();
    result = result.filter(record => 
      record.inviteeName?.toLowerCase().includes(keyword) || 
      record.username?.toLowerCase().includes(keyword) || 
      record.email?.toLowerCase().includes(keyword)
    );
  }
  
  return result;
});

// 获取当前页显示的邀请记录
const displayedRecords = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filteredRecords.value.slice(start, end);
});

// 当搜索关键词改变时，重置分页
watch(searchKeyword, () => {
  currentPage.value = 1;
});

// 处理页码变化
const handleCurrentChange = (page: number) => {
  currentPage.value = page;
};

// 处理每页显示数量变化
const handleSizeChange = (size: number) => {
  pageSize.value = size;
  currentPage.value = 1;
};

// 处理搜索
const handleSearch = () => {
  currentPage.value = 1;
};

// 获取状态名称
const getStatusName = (status: string): string => {
  const statusMap: Record<string, string> = {
    'registered': '已注册',
    'pending': '待注册',
    'expired': '已过期'
  };
  
  return statusMap[status] || status;
};

// 获取状态对应的标签样式
const getStatusTagType = (status: string): string => {
  const typeMap: Record<string, string> = {
    'registered': 'success',
    'pending': 'warning',
    'expired': 'danger'
  };
  
  return typeMap[status] || '';
};

// 格式化日期
const formatDate = (dateString: string): string => {
  if (!dateString) return '未注册';
  
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  } catch (error) {
    return dateString;
  }
};

// 解析设备类型，简化设备信息显示
const parseDeviceType = (deviceInfo: string | undefined): string => {
  if (!deviceInfo) return '未知设备';
  
  const deviceInfo_lower = deviceInfo.toLowerCase();
  
  if (deviceInfo_lower.includes('iphone') || deviceInfo_lower.includes('ipad')) {
    return '苹果设备';
  } else if (deviceInfo_lower.includes('android')) {
    return '安卓设备';
  } else if (deviceInfo_lower.includes('windows')) {
    return '电脑设备';
  } else if (deviceInfo_lower.includes('linux')) {
    return '其他设备';
  } else if (deviceInfo_lower.includes('mac os')) {
    return 'Mac设备';
  } else {
    return '其他设备';
  }
};

// 获取设备类型对应的CSS类名
const getDeviceTagClass = (deviceInfo: string | undefined): string => {
  if (!deviceInfo) return 'other';
  
  const deviceInfo_lower = deviceInfo.toLowerCase();
  
  if (deviceInfo_lower.includes('iphone') || deviceInfo_lower.includes('ipad')) {
    return 'apple';
  } else if (deviceInfo_lower.includes('android')) {
    return 'android';
  } else if (deviceInfo_lower.includes('windows')) {
    return 'windows';
  } else if (deviceInfo_lower.includes('mac os')) {
    return 'mac';
  } else {
    return 'other';
  }
};

// 发送提醒
const sendReminder = (record: InvitationRecord) => {
  selectedRecord.value = record;
  reminderForm.content = `您好，\n\n我之前向您发送了注册邀请。请使用邀请码 ${record.code} 完成注册以获取完整功能。\n\n如有任何问题，请随时与我联系。\n\n谢谢！`;
  reminderDialogVisible.value = true;
};

// 处理发送提醒
const handleSendReminder = () => {
  // 这里应该是调用发送提醒的API
  // 由于没有实际API，所以只是模拟成功
  ElMessage.success(`提醒已发送至 ${selectedRecord.value?.email}`);
  reminderDialogVisible.value = false;
};

// 设备详情对话框状态
const deviceDetailsVisible = ref(false);
const selectedDevice = ref('');

// 处理设备详情
const showDeviceDetails = (row: InvitationRecord) => {
  selectedDevice.value = row.deviceInfo || '未知设备';
  deviceDetailsVisible.value = true;
};
</script>

<style lang="scss" scoped>
.invitation-record-list {
  .list-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 25px;
    padding-bottom: 15px;
    border-bottom: 1px solid #ebeef5;
    flex-wrap: wrap; // 允许在窄屏上换行
    
    .list-title {
      font-size: 18px;
      font-weight: 600;
      color: #303133;
      margin: 0;
      margin-bottom: 10px; // 在换行时提供间距
    }
    
    .search-box {
      margin-left: auto; // 自动将搜索框推到右侧
    }
  }
  
  .table-content {
    margin-top: 20px;
  }
  
  .loading-container,
  .error-container,
  .empty-container {
    padding: 30px 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
  
  .error-actions {
    margin-top: 15px;
  }
  
  .pagination-container {
    margin-top: 20px;
    display: flex;
    justify-content: flex-end;
  }
  
  // 设备信息相关样式
  .truncated-text {
    display: inline-block;
    max-width: 150px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    vertical-align: middle;
  }
  
  .device-details {
    .device-info-text {
      white-space: pre-wrap;
      word-break: break-all;
      font-family: monospace;
      max-height: 400px;
      overflow-y: auto;
      padding: 10px;
      background-color: #f8f9fa;
      border-radius: 4px;
    }
  }
  
  // 移动端卡片视图默认隐藏
  .mobile-view {
    display: none;
  }
  
  // 桌面端表格视图默认显示
  .desktop-view {
    display: block;
  }
  
  // 移动端卡片样式
  .record-card {
    background: #fff;
    border-radius: 8px;
    padding: 15px;
    margin-bottom: 15px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    
    .record-field {
      display: flex;
      margin-bottom: 12px;
      
      &:last-child {
        margin-bottom: 0;
      }
      
      .field-label {
        width: 80px;
        color: #909399;
        font-size: 14px;
      }
      
      .field-value {
        flex: 1;
        font-size: 14px;
        word-break: break-word;
        
        &.device-info {
          display: flex;
          align-items: center;
          
          .truncated-text-mobile {
            flex: 1;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }
      }
    }
  }
  
  // 设备类型标签样式
  .device-tag {
    display: inline-block;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    margin-right: 8px;
    
    &.apple {
      background-color: #f0f9eb;
      color: #67c23a;
      border: 1px solid #e1f3d8;
    }
    
    &.android {
      background-color: #f0f9ff;
      color: #409eff;
      border: 1px solid #d9ecff;
    }
    
    &.windows {
      background-color: #f5f7fa;
      color: #909399;
      border: 1px solid #e4e7ed;
    }
    
    &.mac {
      background-color: #fdf6ec;
      color: #e6a23c;
      border: 1px solid #faecd8;
    }
    
    &.other {
      background-color: #f4f4f5;
      color: #909399;
      border: 1px solid #e9e9eb;
    }
  }
}

// 在小屏设备上特殊处理
@media (max-width: 768px) {
  .invitation-record-list {
    .list-header {
      flex-direction: column; // 垂直排列
      align-items: flex-start; // 左对齐
      
      .list-title {
        margin-bottom: 15px;
        width: 100%;
      }
      
      .search-box {
        width: 100%;
        margin-left: 0; // 移除左边距
        
        .el-input {
          width: 100% !important; // 覆盖内联样式
        }
      }
    }
    
    // 在移动端切换视图
    .mobile-view {
      display: block;
    }
    
    .desktop-view {
      display: none;
    }
    
    // 分页组件样式调整
    .pagination-container {
      .el-pagination {
        justify-content: center;
        flex-wrap: wrap;
        
        .el-pagination__sizes {
          display: none !important; // 隐藏页面大小选择器
        }
      }
    }
  }
}
</style> 