/**
 * 用户功能模块 - 组件索引
 * 
 * 统一导出用户功能相关的所有组件
 */

import ProfileForm from './userProfileFormView.vue';
import ProfileBasicForm from './userProfileBasicFormView.vue';
import ProfileSecuritySettings from './userProfileSecuritySettingsView.vue';
import ProfilePasswordForm from './userProfilePasswordFormView.vue';

export {
  // 用户资料表单
  ProfileForm,
  
  // 基本资料表单
  ProfileBasicForm,
  
  // 安全设置表单
  ProfileSecuritySettings,
  
  // 密码修改表单
  ProfilePasswordForm
};

// 导出默认组件
export default {
  ProfileForm,
  ProfileBasicForm,
  ProfileSecuritySettings,
  ProfilePasswordForm
}; 