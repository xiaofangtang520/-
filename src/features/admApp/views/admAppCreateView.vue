<template>
  <div class="app-create-view">
    <div class="page-header">
      <el-page-header :icon="ArrowLeft" @back="goBack" title="返回应用列表">
        <template #content>
          <span class="page-title">{{ isEdit ? '编辑应用' : '创建应用' }}</span>
        </template>
      </el-page-header>
    </div>
    
    <el-card>
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
        label-position="right"
        v-loading="loading"
      >
        <el-form-item label="应用名称" prop="app_name">
          <el-input v-model="formData.app_name" placeholder="请输入应用名称" />
        </el-form-item>
        
        <el-form-item label="应用图标" prop="app_icon">
          <el-upload
            class="avatar-uploader"
            action="/api/admApp/upload"
            :show-file-list="false"
            :on-success="handleIconSuccess"
            :before-upload="beforeIconUpload"
          >
            <img v-if="formData.app_icon" :src="formData.app_icon" class="avatar" />
            <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
          </el-upload>
          <div class="icon-tip">建议上传正方形图标，尺寸不小于200x200像素</div>
        </el-form-item>
        
        <el-form-item label="应用地址" prop="app_url">
          <el-input v-model="formData.app_url" placeholder="请输入应用访问地址" />
        </el-form-item>
        
        <el-form-item label="应用分类" prop="app_category">
          <el-select
            v-model="formData.app_category"
            placeholder="请选择应用分类"
            clearable
            style="width: 100%"
          >
            <el-option 
              v-for="cat in categories"
              :key="cat"
              :label="cat"
              :value="cat"
            />
            <el-option
              v-if="!categories.includes(newCategory) && newCategory"
              :label="newCategory"
              :value="newCategory"
            />
          </el-select>
          <div class="category-new">
            <el-input
              v-model="newCategory"
              placeholder="输入新分类名称"
              style="width: calc(100% - 90px); margin-right: 10px"
            />
            <el-button @click="addNewCategory" :disabled="!newCategory">添加</el-button>
          </div>
        </el-form-item>
        
        <el-form-item label="权限等级" prop="auth_level">
          <el-select v-model="formData.auth_level" placeholder="请选择权限等级">
            <el-option label="公开" :value="0" />
            <el-option label="普通用户" :value="1" />
            <el-option label="高级用户" :value="2" />
            <el-option label="管理员" :value="3" />
          </el-select>
        </el-form-item>
        
        <el-form-item label="应用描述" prop="app_desc">
          <el-input
            v-model="formData.app_desc"
            type="textarea"
            :rows="4"
            placeholder="请输入应用描述"
          />
        </el-form-item>
        
        <el-form-item>
          <el-switch
            v-model="formData.is_recommend"
            active-text="设为推荐应用"
            :active-value="true"
            :inactive-value="false"
          />
        </el-form-item>
        
        <el-form-item>
          <el-switch
            v-model="formData.is_active"
            active-text="启用应用"
            :active-value="true"
            :inactive-value="false"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="submitForm">{{ isEdit ? '保存修改' : '创建应用' }}</el-button>
          <el-button @click="goBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, inject } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, FormInstance, FormRules } from 'element-plus'
import { ArrowLeft, Plus } from '@element-plus/icons-vue'
import { useAdmAppStore } from '../store'
import type { AppCreateParams, AppUpdateParams } from '../types/admAppTypes'
import { AppService } from '../services'

const route = useRoute()
const router = useRouter()
const appStore = inject<ReturnType<typeof useAdmAppStore>>('appStore') || useAdmAppStore()

// 表单ref
const formRef = ref<FormInstance>()

// 判断是否为编辑模式
const isEdit = computed(() => route.query.mode === 'edit')
const appId = computed(() => route.query.appId as string | undefined)

// 表单数据
const formData = reactive<AppCreateParams & AppUpdateParams>({
  app_name: '',
  app_desc: '',
  app_icon: '',
  app_url: '',
  app_category: '',
  auth_level: 1,
  is_recommend: false,
  is_active: true
})

// 分类相关
const categories = computed(() => {
  const cats = new Set(appStore.appList?.map(app => app.app_category).filter(Boolean) || [])
  return Array.from(cats) as string[]
})
const newCategory = ref('')

// 表单校验规则
const formRules = reactive<FormRules>({
  app_name: [
    { required: true, message: '请输入应用名称', trigger: 'blur' },
    { min: 2, max: 50, message: '应用名称长度应在2-50个字符之间', trigger: 'blur' }
  ],
  app_url: [
    { required: true, message: '请输入应用访问地址', trigger: 'blur' },
    { pattern: /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/, message: '请输入有效的URL地址', trigger: 'blur' }
  ],
  auth_level: [
    { required: true, message: '请选择权限等级', trigger: 'change' }
  ]
})

const loading = ref(false)

// 添加新分类
const addNewCategory = () => {
  if (!newCategory.value) return
  formData.app_category = newCategory.value
  newCategory.value = ''
}

// 图标上传处理
const handleIconSuccess = (res: any) => {
  formData.app_icon = res.data.url;
}

const beforeIconUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    ElMessage.error('上传图标只能是图片格式!')
  }
  if (!isLt2M) {
    ElMessage.error('上传图标大小不能超过2MB!')
  }
  return isImage && isLt2M
}

// 如果是编辑模式，加载应用信息
const loadAppData = async () => {
  if (!isEdit.value || !appId.value) return
  
  loading.value = true
  
  try {
    const appData = await AppService.getAppDetail(appId.value)
    if (appData) {
      // 填充表单数据
      Object.keys(formData).forEach(key => {
        if (key in appData) {
          // @ts-ignore
          formData[key] = appData[key]
        }
      })
    } else {
      ElMessage.error('未找到应用数据')
    }
  } catch (error) {
    ElMessage.error('加载应用数据失败：' + (error instanceof Error ? error.message : String(error)))
  } finally {
    loading.value = false
  }
}

// 表单提交
const submitForm = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      
      try {
        if (isEdit.value && appId.value) {
          // 编辑应用
          await AppService.updateAppInfo(appId.value, formData)
          ElMessage.success('应用更新成功')
        } else {
          // 创建应用
          await AppService.createNewApp(formData)
          ElMessage.success('应用创建成功')
        }
        
        // 刷新应用列表
        if (appStore.loadAppList) {
          await appStore.loadAppList()
        }
        
        goBack()
      } catch (error) {
        ElMessage.error((isEdit.value ? '更新' : '创建') + '应用失败：' + (error instanceof Error ? error.message : String(error)))
      } finally {
        loading.value = false
      }
    }
  })
}

// 返回应用列表
const goBack = () => {
  router.push({ name: 'appList' })
}

onMounted(async () => {
  if (appStore.isEmpty && appStore.loadAppList) {
    await appStore.loadAppList()
  }
  
  if (isEdit.value) {
    await loadAppData()
  }
})
</script>

<style lang="scss">
@import '../styles/admAppCreate.scss';
</style> 