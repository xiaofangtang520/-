<template>
  <div class="invitation-records-view">
    <div class="page-header">
      <div class="header-content">
        <div class="back-button-container">
          <el-button class="back-button" text @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
          </el-button>
          <h1>邀请记录</h1>
        </div>
      </div>
    </div>

    <el-card shadow="hover" class="invitation-code-card">
      <div class="invitation-code-wrapper">
        <div class="invitation-code-label">我的邀请码:</div>
        <div class="invitation-code-content">
          <div class="invitation-code-box">
            <div class="invitation-code" v-if="invitationStore.invitationCode && invitationStore.invitationCode.length > 0">{{ invitationStore.invitationCode }}</div>
            <div class="invitation-code-empty" v-else>暂无邀请码</div>

            <el-button
              class="copy-button"
              type="primary"
              size="default"
              @click="copyInvitationLink"
              v-if="invitationStore.invitationCode && invitationStore.invitationCode.length > 0"
            >
              复制邀请链接
            </el-button>
          </div>

          <!-- 已注册数据，移到最右侧，并改为水平布局 -->
          <div class="registered-count">
            <span class="registered-label">已注册数</span>
            <span class="registered-value">{{ invitationStore.invitedUsers }}</span>
          </div>
        </div>
      </div>
    </el-card>

    <el-card shadow="hover" class="records-card">
      <InvitationRecordList
        :records="invitationStore.records"
        :loading="invitationStore.loading"
        :error="invitationStore.error"
        @reload="loadInvitationRecords"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useInvitationStore } from '../store/invitation-store';
import InvitationRecordList from '../components/InvitationRecordList.vue';
import { ElMessage } from 'element-plus';
import { ArrowLeft } from '@element-plus/icons-vue';

const invitationStore = useInvitationStore();
const router = useRouter();

// 复制邀请链接到剪贴板
const copyInvitationLink = () => {
  if (!invitationStore.invitationCode) return;

  // 构建邀请链接
  const baseUrl = window.location.origin;
  const invitationLink = `${baseUrl}/register?code=${invitationStore.invitationCode}`;

  // 使用clipboard API复制链接
  navigator.clipboard.writeText(invitationLink)
    .then(() => {
      ElMessage.success('邀请链接已复制到剪贴板');
    })
    .catch(err => {
      console.error('无法复制邀请链接:', err);
      ElMessage.error('复制失败，请手动复制');

      // 备用方法：创建临时文本区域
      fallbackCopy(invitationLink);
    });
};

// 备用复制方法
const fallbackCopy = (text: string) => {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.position = 'fixed';
  textArea.style.opacity = '0';
  document.body.appendChild(textArea);
  textArea.select();

  try {
    document.execCommand('copy');
    ElMessage.success('邀请码已复制到剪贴板');
  } catch (err) {
    console.error('备用复制方法失败:', err);
    ElMessage.error('复制失败，请手动复制');
  }

  document.body.removeChild(textArea);
};

// 页面加载时获取数据
onMounted(async () => {
  await loadInvitationCode();
  await loadInvitationRecords();
});

// 加载用户邀请码
const loadInvitationCode = async () => {
  try {

    await invitationStore.loadUserInvitationCode();
  } catch (error) {
    console.error('【视图】加载用户邀请码失败:', error);
  }
};

// 加载邀请记录
const loadInvitationRecords = async () => {
  try {
   
    await invitationStore.loadInvitationRecords();
  } catch (error) {
    console.error('【视图】加载邀请记录失败:', error);
  }
};

// 返回上一页
const goBack = () => {
  router.push('/dashboard');
};
</script>

<style src="../styles/invRecordsView.scss" lang="scss" scoped></style> 