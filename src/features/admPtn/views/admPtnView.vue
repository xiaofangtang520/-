<template>
  <div class="partners-management-container">
    <div class="page-header">
      <div class="header-content">
        <div class="back-button-container">
          <el-button class="back-button" text @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
          <h1>合作伙伴管理</h1>
        </div>
      </div>
    </div>
    
    <el-card class="filter-card">
      <template #header>
        <div class="filter-header">
          <h2>筛选</h2>
          <el-radio-group v-model="filterActive" @change="handleFilterChange">
            <el-radio-button :value="''">全部</el-radio-button>
            <el-radio-button :value="true">已激活</el-radio-button>
            <el-radio-button :value="false">已禁用</el-radio-button>
          </el-radio-group>
        </div>
      </template>
    </el-card>

    <el-card class="partners-card">
      <el-table
        v-loading="loading"
        :data="partners"
        style="width: 100%"
        border
      >
        <el-table-column label="ID" width="80">
          <template #default="scope">
            {{ scope.row.id || scope.row.user_id || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="user.username" label="用户名" width="120" />
        <el-table-column prop="partner_code" label="合作伙伴编码" width="180" />
        <el-table-column prop="partner_level" label="等级" width="100">
          <template #default="scope">
            {{ getPartnerLevelText(scope.row.partner_level) }}
          </template>
        </el-table-column>
        <el-table-column prop="is_active" label="状态" width="100">
          <template #default="scope">
            <el-tag
              :type="scope.row.is_active ? 'success' : 'danger'"
              effect="plain"
            >
              {{ scope.row.is_active ? '已激活' : '已禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="approved_at" label="批准时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.approved_at) }}
          </template>
        </el-table-column>
        <el-table-column label="最后登录" width="180">
          <template #default="scope">
            {{ scope.row.last_login_at ? formatDate(scope.row.last_login_at) : '从未登录' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="scope">
            <el-button
              :type="scope.row.is_active ? 'danger' : 'success'"
              size="small"
              @click="togglePartnerStatus(scope.row)"
            >
              {{ scope.row.is_active ? '禁用' : '激活' }}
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

    <!-- 伙伴详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="合作伙伴详情"
      width="600px"
    >
      <div v-if="currentPartner" class="partner-detail">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="ID">{{ currentPartner.id }}</el-descriptions-item>
          <el-descriptions-item label="用户名">{{ currentPartner.user?.username }}</el-descriptions-item>
          <el-descriptions-item label="合作伙伴编码">{{ currentPartner.partner_code }}</el-descriptions-item>
          <el-descriptions-item label="合作伙伴等级">{{ getPartnerLevelText(currentPartner.partner_level) }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="currentPartner.is_active ? 'success' : 'danger'">
              {{ currentPartner.is_active ? '已激活' : '已禁用' }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="批准时间">{{ formatDate(currentPartner.approved_at) }}</el-descriptions-item>
          <el-descriptions-item label="最后登录">
            {{ currentPartner.last_login_at ? formatDate(currentPartner.last_login_at) : '从未登录' }}
          </el-descriptions-item>
          <el-descriptions-item label="推广数">{{ currentPartner.promotion_count || 0 }}</el-descriptions-item>
          <el-descriptions-item label="累计佣金">{{ formatMoney(currentPartner.total_commission || 0) }}</el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
          <el-button 
            v-if="currentPartner"
            :type="currentPartner.is_active ? 'danger' : 'success'"
            @click="togglePartnerStatus(currentPartner)"
          >
            {{ currentPartner.is_active ? '禁用账户' : '激活账户' }}
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { formatDateTime } from '@/features/partner-status/utils/date-formatter';
import { ArrowLeft } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import admPtnApi from '../api/admPtnApi';

// 定义Partner接口
interface Partner {
  id: number;
  user_id?: number;
  user?: {
    username: string;
    [key: string]: any;
  };
  partner_code: string;
  partner_level: string;
  is_active: boolean;
  approved_at: string;
  last_login_at?: string;
  promotion_count?: number;
  total_commission?: number;
  [key: string]: any;
}

// 定义查询参数接口
interface QueryParams {
  page: number;
  pageSize: number;
  [key: string]: any;
}

const router = useRouter();

// 状态数据
const loading = ref(false);
const partners = ref<Partner[]>([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);
const filterActive = ref<boolean | string>('');
const detailDialogVisible = ref(false);
const currentPartner = ref<Partner | null>(null);

// 返回管理控制台
const goBack = () => {
  router.push('/admin/dashboard');
};

// 生命周期钩子
onMounted(() => {
  fetchPartners();
});

// 方法
const fetchPartners = async () => {
  loading.value = true;
  try {
    const params: QueryParams = {
      page: currentPage.value,
      pageSize: pageSize.value
    };
    
    // 只有当过滤值不是空字符串时才添加
    if (filterActive.value !== '') {
      if (typeof filterActive.value === 'boolean') {
        params.active = filterActive.value;
      } else if (filterActive.value === 'true') {
        params.active = true;
      } else if (filterActive.value === 'false') {
        params.active = false;
      }
    }
    
    const response = await admPtnApi.getPartners(params);
    partners.value = response.partners || [];
    total.value = response.total || 0;
    loading.value = false;
  } catch (error) {
    ElMessage.error('获取合作伙伴列表失败');
    console.error(error);
    loading.value = false;
  }
};

const handleFilterChange = () => {
  currentPage.value = 1;
  fetchPartners();
};

const handleSizeChange = (val: number) => {
  pageSize.value = val;
  fetchPartners();
};

const handleCurrentChange = (val: number) => {
  currentPage.value = val;
  fetchPartners();
};

const getPartnerLevelText = (level: string) => {
  switch (level) {
    case 'basic':
      return '基础';
    case 'silver':
      return '银牌';
    case 'gold':
      return '金牌';
    case 'platinum':
      return '白金';
    default:
      return level;
  }
};

const formatDate = (dateString: string) => {
  return formatDateTime(new Date(dateString));
};

const formatMoney = (amount: number) => {
  return `¥${amount.toFixed(2)}`;
};

const showDetailDialog = (partner: Partner) => {
  currentPartner.value = partner;
  detailDialogVisible.value = true;
};

const togglePartnerStatus = (partner: Partner) => {
  const newStatus = !partner.is_active;
  const actionText = newStatus ? '激活' : '禁用';
  
  ElMessageBox.confirm(
    `确认要${actionText}此合作伙伴账户吗？`,
    '确认操作',
    {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      const partnerId = partner.user_id || partner.id;
      await admPtnApi.updatePartnerStatus(partnerId, newStatus);
      ElMessage.success(`合作伙伴账户已${actionText}`);
      
      // 刷新数据
      fetchPartners();
      
      // 如果当前正在查看详情，更新详情数据
      if (currentPartner.value && currentPartner.value.id === partner.id) {
        currentPartner.value.is_active = newStatus;
      }
    } catch (error) {
      ElMessage.error(`${actionText}账户失败`);
      console.error(error);
    }
  }).catch(() => {
    // 用户取消操作
  });
};
</script>

<style lang="scss" scoped>
@use '../styles/index.scss';
</style> 