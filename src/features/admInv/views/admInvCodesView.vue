<template>
  <div class="invitation-management-container">
    <div class="page-header">
      <div class="header-content">
        <div class="back-button-container">
          <el-button class="back-button" text @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
          <h1>用户邀请码管理</h1>
        </div>
      </div>
    </div>
    
    <el-card class="management-card">
      <template #header>
        <div class="card-header">
          <h2>用户邀请码列表</h2>
          <div class="search-container">
            <el-input 
              v-model="searchQuery" 
              placeholder="搜索用户名/邀请码" 
              clearable
              @input="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </div>
        </div>
      </template>
      
      <el-table 
        :data="filteredUserCodes" 
        border 
        style="width: 100%"
        v-loading="loading"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column label="用户名" width="120">
          <template #default="scope">
            {{ scope.row.user?.username || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="邀请码" width="150">
          <template #default="scope">
            {{ scope.row.invitation_code }}
          </template>
        </el-table-column>
        <el-table-column label="已邀请人数" width="120">
          <template #default="scope">
            {{ scope.row.usedCount || 0 }}
          </template>
        </el-table-column>
        <el-table-column label="注册时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100">
          <template #default="scope">
            <el-button
              size="small"
              type="primary"
              plain
              @click="copyInviteCode(scope.row.invitation_code)"
            >复制</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 30, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script lang="ts" setup>
import { ref, onMounted, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { ArrowLeft, Search } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import admInvApi from '../api/admInvApi';

const router = useRouter();
const loading = ref(false);
const searchQuery = ref('');

// 用户邀请码列表
const userCodes = ref([]);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 过滤后的用户邀请码
const filteredUserCodes = computed(() => {
  return userCodes.value;
});

// 返回上一页
const goBack = () => {
  router.push('/admin/dashboard');
};

// 格式化日期
const formatDate = (dateString: string) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

// 获取数据
onMounted(() => {
  fetchUserCodes();
});

// 获取用户邀请码列表
const fetchUserCodes = async () => {
  loading.value = true;
  try {
    const response = await admInvApi.getInvitationCodes({
      page: currentPage.value,
      pageSize: pageSize.value,
      query: searchQuery.value || undefined
    });
    
    console.log('收到邀请码列表响应:', response);
    
    if (response && response.data && response.data.success && response.data.data) {
      userCodes.value = response.data.data.items;
      total.value = response.data.data.total;
    } else {
      console.error('响应数据格式不符合预期:', response);
      ElMessage.error('获取数据格式错误');
    }
  } catch (error) {
    console.error('获取邀请码列表出错:', error);
    ElMessage.error('获取邀请码列表失败');
  } finally {
    loading.value = false;
  }
};

// 分页方法
const handleSizeChange = (val: number) => {
  pageSize.value = val;
  fetchUserCodes();
};

const handleCurrentChange = (val: number) => {
  currentPage.value = val;
  fetchUserCodes();
};

// 搜索处理
const handleSearch = () => {
  currentPage.value = 1; // 重置到第一页
  fetchUserCodes();
};

// 复制邀请码
const copyInviteCode = (code: string) => {
  navigator.clipboard.writeText(code)
    .then(() => {
      ElMessage.success('邀请码已复制到剪贴板');
    })
    .catch(() => {
      // 如果API不可用，使用传统方法
      const textarea = document.createElement('textarea');
      textarea.value = code;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      ElMessage.success('邀请码已复制到剪贴板');
    });
};
</script>

<style lang="scss" scoped>
@use '../styles/index.scss';

.id-column {
  font-weight: bold;
  color: #333;
}
</style> 