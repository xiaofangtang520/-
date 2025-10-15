/**
 * 登录模块 - 表单服务
 */
import { ElMessage } from 'element-plus';
import { loginApi } from '../api/loginApi';
import { LoginFormData, LoginFormErrors, LoginSubmitData } from '../types/loginTypes';
import { validateLoginForm } from '../utils/loginValidator';

/**
 * 验证并准备表单提交数据
 * @param form 表单数据
 * @param errors 错误对象，将被修改
 * @returns 验证通过返回处理后的数据，否则返回null
 */
export const prepareLoginSubmit = (form: LoginFormData, errors: LoginFormErrors): LoginSubmitData | null => {
  // 验证表单
  if (!validateLoginForm(form, errors)) {
    ElMessage.warning('请填写所有必填字段');
    return null;
  }
  
  // 返回处理后的数据
  return {
    username: form.username.trim(),
    password: form.password,
    remember: form.remember
  };
};

/**
 * 处理登录表单提交
 * @param formData 表单数据
 * @returns Promise<boolean>
 */
export const submitLoginForm = async (formData: LoginSubmitData): Promise<boolean> => {
  try {
    // 调用登录API
    const response = await loginApi.login({
      username: formData.username.trim(),
      password: formData.password,
      remember: formData.remember
    });
    
    // 登录成功处理
    return true;
  } catch (error: any) {
    // 登录失败处理
    console.error('登录失败:', error);
    const errorMessage = error.message || '登录失败，请检查您的用户名和密码';
    ElMessage.error(errorMessage);
    return false;
  }
}; 