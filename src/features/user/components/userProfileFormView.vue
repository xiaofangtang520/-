<template>
  <div class="profile-form">
    <el-form 
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="100px"
      :disabled="loading"
      status-icon
    >
      <el-form-item label="昵称" prop="username">
        <el-input v-model="form.username" placeholder="请输入昵称" />
      </el-form-item>
      
      <el-form-item label="邮箱" prop="email">
        <el-input v-model="form.email" placeholder="请输入邮箱" />
      </el-form-item>
      
      <el-form-item label="手机号码" prop="phone">
        <el-input v-model="form.phone" placeholder="请输入手机号码" />
      </el-form-item>
      
      <el-form-item label="性别" prop="gender">
        <el-radio-group v-model="form.gender">
          <el-radio value="male">男</el-radio>
          <el-radio value="female">女</el-radio>
          <el-radio value="other">其他</el-radio>
          <el-radio value="prefer_not_to_say">不愿透露</el-radio>
        </el-radio-group>
      </el-form-item>
      
      <el-form-item label="生日" prop="birthday">
        <el-date-picker
          v-model="form.birthday"
          type="date"
          placeholder="选择生日"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
        />
      </el-form-item>
      
      <el-form-item label="个人网站" prop="website">
        <el-input 
          v-model="form.website" 
          placeholder="请输入个人网站地址"
          prefix-icon="Link"
        />
      </el-form-item>
      
      <el-form-item label="地址" prop="address">
        <el-input 
          v-model="form.address" 
          type="textarea" 
          :rows="2" 
          placeholder="请输入地址"
        />
      </el-form-item>
      
      <el-form-item label="个人简介" prop="bio">
        <el-input 
          v-model="form.bio" 
          type="textarea" 
          :rows="4" 
          placeholder="请输入个人简介"
        />
      </el-form-item>
      
      <el-form-item>
        <el-button 
          type="primary" 
          @click="submitForm" 
          :loading="loading"
        >
          保存修改
        </el-button>
        <el-button @click="resetForm">重置</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue';
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage } from 'element-plus';
import type { UserProfile, UpdateProfileRequest } from '../types';

const props = defineProps<{
  profile?: UserProfile | null;
  loading?: boolean;
}>();

const emit = defineEmits<{
  (e: 'update', data: UpdateProfileRequest): void;
}>();

// 表单实例
const formRef = ref<FormInstance>();

// 表单数据
const form = reactive<UpdateProfileRequest>({
  username: '',
  email: '',
  phone: '',
  gender: 'prefer_not_to_say',
  birthday: '',
  website: '',
  address: '',
  bio: ''
});

// 表单验证规则
const rules = reactive<FormRules>({
  username: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  website: [
    { type: 'url', message: '请输入正确的网址', trigger: 'blur' }
  ]
});

// 当个人资料数据变更时更新表单
watch(() => props.profile, (newProfile) => {
  if (newProfile) {
    Object.keys(form).forEach(key => {
      const typedKey = key as keyof UpdateProfileRequest;
      // @ts-ignore - 动态赋值
      if (newProfile[typedKey] !== undefined) {
        // @ts-ignore - 动态赋值
        form[typedKey] = newProfile[typedKey];
      }
    });
  }
}, { immediate: true, deep: true });

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return;
  
  try {
    await formRef.value.validate();
    emit('update', form);
  } catch (error) {
    console.error('表单验证失败:', error);
    ElMessage.error('表单填写有误，请检查');
  }
};

// 重置表单
const resetForm = () => {
  if (!formRef.value) return;
  formRef.value.resetFields();
  
  // 重新加载原始数据
  if (props.profile) {
    Object.keys(form).forEach(key => {
      const typedKey = key as keyof UpdateProfileRequest;
      // @ts-ignore - 动态赋值
      if (props.profile && props.profile[typedKey] !== undefined) {
        // @ts-ignore - 动态赋值
        form[typedKey] = props.profile[typedKey];
      }
    });
  }
};
</script>

<style scoped lang="scss">
.profile-form {
  max-width: 600px;
  margin: 0 auto;
}
</style> 