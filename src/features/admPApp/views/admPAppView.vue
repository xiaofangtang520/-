<template>
  <div class="partner-applications-container">
    <div class="page-header">
      <div class="header-content">
        <div class="back-button-container">
          <el-button class="back-button" text @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
          <h1>合作伙伴申请管理</h1>
        </div>
      </div>
    </div>
    
    <el-card class="filter-card">
      <template #header>
        <div class="filter-header">
          <h2>筛选</h2>
          <el-radio-group v-model="filterStatus" @change="handleFilterChange">
            <el-radio-button value="">全部</el-radio-button>
            <el-radio-button value="pending">待审核</el-radio-button>
            <el-radio-button value="approved">已批准</el-radio-button>
            <el-radio-button value="rejected">已拒绝</el-radio-button>
          </el-radio-group>
        </div>
      </template>
    </el-card>

    <el-card class="applications-card">
      <el-table
        v-loading="loading"
        :data="applications"
        style="width: 100%"
        border
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="user.username" label="用户名" width="120" />
        <el-table-column prop="apply_type" label="申请类型" width="100">
          <template #default="scope">
            {{ scope.row.apply_type === 'company' ? '公司' : '个人' }}
          </template>
        </el-table-column>
        <el-table-column label="申请名称" min-width="150">
          <template #default="scope">
            {{ scope.row.apply_type === 'company' ? scope.row.company_name : scope.row.personal_name }}
          </template>
        </el-table-column>
        <el-table-column prop="contact_person" label="联系人" width="100" />
        <el-table-column prop="contact_phone" label="联系电话" width="130" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag
              :type="getStatusTag(scope.row.status)"
              effect="plain"
            >
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="申请时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="150">
          <template #default="scope">
            <el-button
              v-if="scope.row.status === 'pending'"
              type="primary"
              size="small"
              @click="showReviewDialog(scope.row)"
            >
              审核
            </el-button>
            <el-button
              type="info"
              size="small"
              @click="showDetailDialog(scope.row)"
            >
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 申请详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="申请详情"
      width="600px"
    >
      <div v-if="currentApplication" class="application-detail">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="申请ID">{{ currentApplication.id }}</el-descriptions-item>
          <el-descriptions-item label="用户名">{{ currentApplication.user?.username }}</el-descriptions-item>
          <el-descriptions-item label="申请类型">{{ currentApplication.apply_type === 'company' ? '公司' : '个人' }}</el-descriptions-item>
          
          <template v-if="currentApplication.apply_type === 'company'">
            <el-descriptions-item label="公司名称">{{ currentApplication.company_name }}</el-descriptions-item>
          </template>
          <template v-else>
            <el-descriptions-item label="姓名">{{ currentApplication.personal_name }}</el-descriptions-item>
            <el-descriptions-item label="微信" v-if="currentApplication.wechat">{{ currentApplication.wechat }}</el-descriptions-item>
            <el-descriptions-item label="QQ" v-if="currentApplication.qq">{{ currentApplication.qq }}</el-descriptions-item>
          </template>
          
          <el-descriptions-item label="联系人">{{ currentApplication.contact_person }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ currentApplication.contact_phone }}</el-descriptions-item>
          <el-descriptions-item label="邮箱">{{ currentApplication.email }}</el-descriptions-item>
          <el-descriptions-item label="申请描述">{{ currentApplication.description || '无' }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTag(currentApplication.status)">
              {{ getStatusText(currentApplication.status) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="申请时间">{{ formatDate(currentApplication.created_at) }}</el-descriptions-item>
          
          <!-- 如果已经审核，显示审核结果 -->
          <template v-if="currentApplication.status !== 'pending'">
            <el-descriptions-item label="审核时间">{{ formatDate(currentApplication.updated_at) }}</el-descriptions-item>
            <el-descriptions-item label="审核意见">{{ currentApplication.admin_comment || '无' }}</el-descriptions-item>
          </template>
        </el-descriptions>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button 
            v-if="currentApplication && currentApplication.status === 'pending'" 
            type="primary" 
            @click="showReviewDialog(currentApplication)"
          >
            审核申请
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 审核对话框 -->
    <el-dialog
      v-model="reviewDialogVisible"
      title="审核申请"
      width="500px"
    >
      <div v-if="currentApplication" class="review-form">
        <p>
          您正在审核 <b>{{ currentApplication.user?.username }}</b> 的合作伙伴申请（申请 ID: {{ currentApplication.id }}）
        </p>
        
        <el-form :model="reviewForm" label-width="100px">
          <el-form-item label="审核结果">
            <el-radio-group v-model="reviewForm.status">
              <el-radio value="approved">批准</el-radio>
              <el-radio value="rejected">拒绝</el-radio>
            </el-radio-group>
          </el-form-item>
          
          <el-form-item label="审核意见">
            <el-input
              v-model="reviewForm.comment"
              type="textarea"
              :rows="4"
              placeholder="请输入审核意见（可选）"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="reviewDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitReview" :loading="submitting">
            确认
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { formatDateTime } from '@/features/partner-application/utils/date-utils';
import { ArrowLeft } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import admPAppApi from '../api/admPAppApi';

// 定义申请接口
interface Application {
  id: number;
  user?: {
    username: string;
    [key: string]: any;
  };
  apply_type: 'company' | 'personal';
  company_name?: string;
  personal_name?: string;
  wechat?: string;
  qq?: string;
  contact_person: string;
  contact_phone: string;
  email: string;
  description?: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at?: string;
  admin_comment?: string;
  [key: string]: any;
}

// 查询参数接口
interface QueryParams {
  page: number;
  pageSize: number;
  status?: string;
  [key: string]: any;
}

const router = useRouter();

// 状态数据
const loading = ref(false);
const submitting = ref(false);
const applications = ref<Application[]>([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);
const filterStatus = ref('');
const detailDialogVisible = ref(false);
const reviewDialogVisible = ref(false);
const currentApplication = ref<Application | null>(null);

// 审核表单
const reviewForm = reactive({
  status: 'approved',
  comment: ''
});

// 返回管理控制台
const goBack = () => {
  router.push('/admin/dashboard');
};

// 生命周期钩子
onMounted(() => {
  fetchPartnerApplications();
});

// 方法
const fetchPartnerApplications = async () => {
  loading.value = true;
  try {
    const params: QueryParams = {
      page: currentPage.value,
      pageSize: pageSize.value
    };
    
    if (filterStatus.value) {
      params.status = filterStatus.value;
    }
    
    console.log('【合作伙伴申请管理】发送请求参数:', params);
    
    const response = await admPAppApi.getPartnerApplications(params);
    console.log('【合作伙伴申请管理】收到响应数据:', response);
    
    applications.value = response.applications || [];
    total.value = response.total || 0;
    
    if (applications.value.length === 0) {
      console.log('【合作伙伴申请管理】没有获取到申请数据');
    } else {
      console.log(`【合作伙伴申请管理】获取到 ${applications.value.length} 条记录`);
    }
    
    loading.value = false;
  } catch (error: any) {
    console.error('【合作伙伴申请管理】获取列表失败:', error);
    console.error('【合作伙伴申请管理】错误详情:', error.response?.data || error.message);
    ElMessage.error('获取合作伙伴申请列表失败');
    loading.value = false;
  }
};

const handleFilterChange = () => {
  currentPage.value = 1;
  fetchPartnerApplications();
};

const handleSizeChange = (val: number) => {
  pageSize.value = val;
  fetchPartnerApplications();
};

const handleCurrentChange = (val: number) => {
  currentPage.value = val;
  fetchPartnerApplications();
};

const getStatusTag = (status: string) => {
  switch (status) {
    case 'pending':
      return 'warning';
    case 'approved':
      return 'success';
    case 'rejected':
      return 'danger';
    default:
      return 'info';
  }
};

const getStatusText = (status: string) => {
  switch (status) {
    case 'pending':
      return '待审核';
    case 'approved':
      return '已批准';
    case 'rejected':
      return '已拒绝';
    default:
      return '未知';
  }
};

const formatDate = (dateString: string | undefined) => {
  return dateString ? formatDateTime(new Date(dateString)) : '-';
};

const showDetailDialog = async (application: Application) => {
  try {
    loading.value = true;
    const response = await admPAppApi.getApplicationDetail(application.id);
    currentApplication.value = response.application || application;
    detailDialogVisible.value = true;
    loading.value = false;
  } catch (error) {
    ElMessage.error('获取申请详情失败');
    console.error(error);
    loading.value = false;
  }
};

const showReviewDialog = (application: Application) => {
  currentApplication.value = application;
  reviewForm.status = 'approved';
  reviewForm.comment = '';
  reviewDialogVisible.value = true;
  
  // 如果详情对话框是打开的，关闭它
  if (detailDialogVisible.value) {
    detailDialogVisible.value = false;
  }
};

const submitReview = async () => {
  if (!currentApplication.value) return;
  
  submitting.value = true;
  try {
    const { status, comment } = reviewForm;
    
    await admPAppApi.reviewPartnerApplication(
      currentApplication.value.id,
      status,
      comment
    );
    
    ElMessage.success(
      status === 'approved' 
        ? '申请已批准，用户已成为合作伙伴' 
        : '申请已拒绝'
    );
    
    reviewDialogVisible.value = false;
    
    // 刷新列表
    fetchPartnerApplications();
    
    submitting.value = false;
  } catch (error) {
    ElMessage.error('提交审核结果失败');
    console.error(error);
    submitting.value = false;
  }
};
</script>

<style lang="scss" scoped>
@use '../styles/index.scss';
</style> 