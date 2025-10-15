/**
 * 应用管理模块API导出文件
 */

// 导出API函数
export {
  getAppList,
  getAppDetail,
  createApp,
  updateApp,
  deleteApp,
  getRecommendedApps,
  getAppsByCategory
} from './admAppApi'

// 类型导出从types目录下导入
export type { AppItem, AppCreateParams, AppUpdateParams } from '../types/admAppTypes' 