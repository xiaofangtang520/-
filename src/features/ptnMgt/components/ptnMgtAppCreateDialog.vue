<template>
  <el-dialog
    :model-value="visible"
    @update:model-value="handleVisibleChange"
    title="创建应用"
    width="500px"
    @close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="100px"
    >
      <el-form-item label="应用名称" prop="name">
        <el-input v-model="form.name" />
      </el-form-item>
      <el-form-item label="应用类型" prop="appType">
        <el-radio-group v-model="form.appType">
          <el-radio label="website">网站应用</el-radio>
          <el-radio label="mobile">移动应用</el-radio>
          <el-radio label="miniprogram">小程序</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="submitForm">确认</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch, reactive } from 'vue';
import type { FormInstance, FormRules } from 'element-plus';

const props = defineProps<{
  visible: boolean;
  activeTab: string;
}>();

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void;
  (e: 'submit', form: any): void;
}>();

const formRef = ref<FormInstance | null>(null);
const form = reactive({
  name: '',
  description: '',
  appType: props.activeTab || 'website',
});

// 表单验证规则
const rules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入应用名称', trigger: 'blur' },
  ],
  appType: [
    { required: true, message: '请选择应用类型', trigger: 'change' }
  ]
});

// 监听activeTab变化
watch(() => props.activeTab, (newValue) => {
  if (newValue) {
    form.appType = newValue;
  }
});

// 处理visible状态变化
const handleVisibleChange = (val: boolean) => {
  emit('update:visible', val);
};

// 关闭对话框
const handleClose = () => {
  emit('update:visible', false);
};

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return;
  
  await formRef.value.validate((valid) => {
    if (valid) {
      emit('submit', form);
    }
  });
};
</script> 