/**
 * 登录模块 - 表单验证工具
 */

import { LoginFormData, LoginFormErrors } from '../types/loginTypes';

/**
 * 检查必填字段
 * @param value 要检查的值
 * @returns 是否通过验证
 */
export function required(value: any): boolean {
  return value !== null && value !== undefined && String(value).trim() !== '';
}

/**
 * 验证邮箱格式
 * @param value 邮箱地址
 * @returns 是否通过验证
 */
export function isValidEmail(value: string): boolean {
  if (!value) return false;
  
  // 基础邮箱格式验证
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(value);
}

/**
 * 验证用户名或邮箱格式
 * 可以是有效的邮箱或用户名（字母数字下划线组合，4-30位）
 * @param value 要验证的值
 * @returns 是否通过验证
 */
export function isValidUsernameOrEmail(value: string): boolean {
  if (!value) return false;
  
  // 邮箱格式验证
  if (isValidEmail(value)) return true;
  
  // 用户名格式验证（字母数字下划线，4-30位）
  const usernameRegex = /^[a-zA-Z0-9_]{4,30}$/;
  return usernameRegex.test(value);
}

/**
 * 验证邀请码格式
 * 邀请码规则：8-16位字母数字组合
 * @param code 邀请码
 * @returns 是否有效
 */
export function validateInvitationCodeFormat(code: string): boolean {
  if (!code) return false;
  
  // 邀请码格式：8-16位字母数字
  const codeRegex = /^[a-zA-Z0-9]{8,16}$/;
  return codeRegex.test(code);
}

/**
 * 验证密码长度
 * @param value 密码
 * @param minLength 最小长度
 * @returns 是否通过验证
 */
export function validatePasswordLength(value: string, minLength: number = 8): boolean {
  if (!value) return false;
  return value.length >= minLength;
}

/**
 * 验证密码强度
 * @param value 密码
 * @returns 是否通过验证
 */
export function validatePasswordStrength(value: string): boolean {
  if (!value) return false;
  
  // 密码强度规则：
  // 1. 至少8位
  // 2. 包含大小写字母
  // 3. 包含数字
  // 4. 包含特殊字符
  const hasUpperCase = /[A-Z]/.test(value);
  const hasLowerCase = /[a-z]/.test(value);
  const hasNumbers = /\d/.test(value);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(value);
  
  return value.length >= 8 && hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar;
}

/**
 * 获取密码强度分数
 * @param value 密码
 * @returns 密码强度分数（0-4）
 */
export function getPasswordStrengthScore(value: string): number {
  if (!value) return 0;
  
  let score = 0;
  
  // 长度检查
  if (value.length >= 8) score++;
  
  // 包含数字
  if (/\d/.test(value)) score++;
  
  // 包含字母
  if (/[a-zA-Z]/.test(value)) score++;
  
  // 包含特殊字符
  if (/[!@#$%^&*(),.?":{}|<>]/.test(value)) score++;
  
  return score;
}

/**
 * 验证两次输入的密码是否匹配
 * @param password 密码
 * @param confirmPassword 确认密码
 * @returns 是否匹配
 */
export function passwordsMatch(password: string, confirmPassword: string): boolean {
  return password === confirmPassword;
}

/**
 * 验证登录表单
 * @param form 登录表单数据
 * @param errors 错误对象，将被修改
 * @returns 是否验证通过
 */
export const validateLoginForm = (
  form: LoginFormData, 
  errors: LoginFormErrors
): boolean => {
  let valid = true;
  
  // 重置错误
  errors.username = '';
  errors.password = '';
  
  // 验证用户名
  if (!form.username.trim()) {
    errors.username = '请输入用户名或邮箱';
    valid = false;
  }
  
  // 验证密码
  if (!form.password) {
    errors.password = '请输入密码';
    valid = false;
  } else if (form.password.length < 6) {
    errors.password = '密码长度不能少于6位';
    valid = false;
  }
  
  return valid;
};

/**
 * 检查表单是否有效（用于禁用/启用提交按钮）
 * @param form 登录表单数据
 * @returns 表单是否有效
 */
export const isLoginFormValid = (form: LoginFormData): boolean => {
  return !!form.username.trim() && !!form.password && form.password.length >= 6;
}; 