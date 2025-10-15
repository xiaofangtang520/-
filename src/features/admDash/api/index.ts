/**
 * 仪表盘模块API导出文件
 */

// 导出API函数
export {
  getDashList,
  getDashDetail,
  createDash,
  updateDash,
  deleteDash,
  getRecommendedDashes,
  getDashesByCategory
} from './admDashApi'

// 类型导出从types目录下导入
export type { DashItem, DashCreateParams, DashUpdateParams } from '../types/admDashTypes' 