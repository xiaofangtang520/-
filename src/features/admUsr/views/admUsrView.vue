<template>
  <admin-users-layout>
    <div class="user-management-container">
      <div class="back-button-container">
        <el-button class="back-button" text @click="goBack">
          <el-icon><ArrowLeft /></el-icon> 返回
        </el-button>
      </div>
      <el-card class="management-card">
        <template #header>
          <div class="card-header">
            <h2>用户列表</h2>
            <div class="search-container">
              <el-input 
                v-model="searchQuery" 
                placeholder="搜索用户名/邮箱" 
                clearable
                @keyup.enter="handleSearch"
              >
                <template #prefix>
                  <el-icon><Search /></el-icon>
                </template>
                <template #append>
                  <el-button @click="handleSearch">搜索</el-button>
                </template>
              </el-input>
            </div>
          </div>
        </template>
        
        <el-table 
          :data="users" 
          border 
          style="width: 100%" 
          v-loading="loading"
        >
          <el-table-column prop="id" label="ID" width="80" />
          <el-table-column prop="username" label="用户名" width="120" />
          <el-table-column prop="email" label="邮箱" width="200" />
          <el-table-column prop="role" label="角色">
            <template #default="scope">
              <el-tag v-if="scope.row.role === 'admin'" type="danger">管理员</el-tag>
              <el-tag v-else-if="scope.row.role === 'partner'" type="warning">授权合作者</el-tag>
              <el-tag v-else type="info">普通用户</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createdAt" label="注册时间" width="180" />
          <el-table-column prop="lastLoginAt" label="最后登录" width="180" />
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
  </admin-users-layout>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import { Search, ArrowLeft } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import axios from 'axios';
import { ElMessage } from 'element-plus';
import AdminUsersLayout from '../components/AdminUsersLayout.vue';

const router = useRouter();

// 用户列表状态
const users = ref([]);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
const loading = ref(false);
const searchQuery = ref('');

// 返回管理控制台
const goBack = () => {
  router.push('/admin/dashboard');
};

// 生命周期钩子
onMounted(() => {
  fetchUsers();
});

// 分页方法
const handleSizeChange = (val: number) => {
  pageSize.value = val;
  fetchUsers();
};

const handleCurrentChange = (val: number) => {
  currentPage.value = val;
  fetchUsers();
};

// 搜索处理
const handleSearch = () => {
  currentPage.value = 1; // 重置到第一页
  fetchUsers();
};

// 获取用户列表
const fetchUsers = async () => {
  loading.value = true;
  try {
    const response = await axios.get('/api/admin/users', {
      params: {
        page: currentPage.value,
        pageSize: pageSize.value,
        search: searchQuery.value
      }
    });
    
    if (response.data.code === 0) {
      users.value = response.data.data.users;
      total.value = response.data.data.total;
    } else {
      ElMessage.error(response.data.message || '获取用户列表失败');
    }
  } catch (error) {
    console.error('获取用户列表失败:', error);
    ElMessage.error('获取用户列表失败，请检查网络连接');
  } finally {
    loading.value = false;
  }
};
</script>

<style lang="scss" scoped>
@use '../styles/index.scss';
</style> 