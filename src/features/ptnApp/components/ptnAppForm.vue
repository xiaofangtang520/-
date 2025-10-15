<template>
  <el-form 
    label-position="top" 
    :model="formData" 
    :rules="formRules"
    ref="formRef"
  >
    <el-form-item label="申请类型" prop="apply_type">
      <el-radio-group v-model="formData.apply_type">
        <el-radio value="company">企业申请</el-radio>
        <el-radio value="personal">个人申请</el-radio>
      </el-radio-group>
    </el-form-item>
    
    <el-form-item 
      v-if="formData.apply_type === 'company'" 
      label="公司名称" 
      prop="company_name"
    >
      <el-input v-model="formData.company_name" placeholder="请输入公司名称"></el-input>
    </el-form-item>
    
    <!-- 个人申请时显示微信和QQ字段 -->
    <el-form-item 
      v-if="formData.apply_type === 'personal'" 
      label="微信" 
      prop="wechat"
    >
      <el-input v-model="formData.wechat" placeholder="请输入微信号(选填)"></el-input>
    </el-form-item>

    <el-form-item 
      v-if="formData.apply_type === 'personal'" 
      label="QQ" 
      prop="qq"
    >
      <el-input v-model="formData.qq" placeholder="请输入QQ号(选填)"></el-input>
    </el-form-item>
    
    <el-form-item label="联系人姓名" prop="contact_name">
      <el-input v-model="formData.contact_name" placeholder="请输入联系人姓名"></el-input>
    </el-form-item>
    
    <el-form-item label="联系电话" prop="contact_phone">
      <el-input v-model="formData.contact_phone" placeholder="请输入联系电话"></el-input>
    </el-form-item>
    
    <el-form-item label="联系邮箱" prop="contact_email">
      <el-input v-model="formData.contact_email" placeholder="请输入联系邮箱"></el-input>
    </el-form-item>
    
    <el-form-item label="申请理由" prop="reason">
      <el-input 
        v-model="formData.reason" 
        type="textarea" 
        :rows="4"
        placeholder="请简述申请成为合作伙伴的理由和期望"
      ></el-input>
    </el-form-item>
    
    <div class="form-buttons">
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" @click="submitForm" :loading="submitting">提交申请</el-button>
    </div>
  </el-form>
</template>

<script setup lang="ts">
import { ref, reactive, defineEmits, defineProps } from 'vue';
import { ElMessage, FormInstance, FormRules } from 'element-plus';
import type { ApplicationFormData } from '../api/partnerApplicationApi';

const props = defineProps({
  submitting: {
    type: Boolean,
    default: false
  },
  initialData: {
    type: Object,
    default: () => ({
      apply_type: 'company',
      company_name: '',
      contact_name: '',
      contact_phone: '',
      contact_email: '',
      reason: '',
      wechat: '',
      qq: ''
    })
  }
});

const emit = defineEmits(['submit', 'cancel']);

// 表单实例引用
const formRef = ref<FormInstance>();

// 表单数据
const formData = reactive<ApplicationFormData>({
  apply_type: props.initialData.apply_type || 'company',
  company_name: props.initialData.company_name || '',
  contact_name: props.initialData.contact_name || '',
  contact_phone: props.initialData.contact_phone || '',
  contact_email: props.initialData.contact_email || '',
  reason: props.initialData.reason || '',
  wechat: props.initialData.wechat || '',
  qq: props.initialData.qq || ''
});

// 表单验证规则
const formRules = reactive<FormRules>({
  apply_type: [
    { required: true, message: '请选择申请类型', trigger: 'change' }
  ],
  company_name: [
    { required: true, message: '请输入公司名称', trigger: 'blur' },
    { min: 2, max: 100, message: '长度在2到100个字符', trigger: 'blur' }
  ],
  wechat: [
    { required: false },
    { max: 30, message: '微信号不超过30个字符', trigger: 'blur' }
  ],
  qq: [
    { required: false },
    { pattern: /^\d{5,11}$/, message: 'QQ号格式不正确', trigger: 'blur' }
  ],
  contact_name: [
    { required: true, message: '请输入联系人姓名', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在2到50个字符', trigger: 'blur' }
  ],
  contact_phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号码', trigger: 'blur' }
  ],
  contact_email: [
    { required: false },
    { type: 'email', message: '请输入有效的邮箱地址', trigger: 'blur' }
  ],
  reason: [
    { required: true, message: '请输入申请理由', trigger: 'blur' },
    { min: 10, max: 1000, message: '长度在10到1000个字符', trigger: 'blur' }
  ]
});

// 处理取消
const handleCancel = () => {
  emit('cancel');
};

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return;
  
  await formRef.value.validate(async (valid, fields) => {
    if (valid) {
      // 创建要提交的数据对象，根据申请类型过滤字段
      const submitData = { ...formData };
      
      // 如果是企业申请，移除个人申请相关字段
      if (submitData.apply_type === 'company') {
        submitData.wechat = '';
        submitData.qq = '';
      } 
      // 如果是个人申请，移除企业申请相关字段
      else if (submitData.apply_type === 'personal') {
        submitData.company_name = '';
      }
      
      console.log('【申请表单】处理后的提交数据:', submitData);
      emit('submit', submitData);
    } else {
      console.error('【申请表单】表单验证失败', fields);
    }
  });
};

// 暴露方法给父组件
defineExpose({
  formData,
  resetForm: () => {
    if (formRef.value) {
      formRef.value.resetFields();
    }
  }
});
</script>

<style lang="scss" scoped>
.form-buttons {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}
</style> 