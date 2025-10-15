/**
 * 应用管理模块导出入口
 * 只导出需要的API，不包含任何逻辑
 */

// 导出核心API
export { createAdmAppApp, createAdmAppRouter, startAdmAppApp } from './admAppApp'

// 导出类型
export type { App } from 'vue'
export type { Router } from 'vue-router' 