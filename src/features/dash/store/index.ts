/**
 * 仪表盘模块 - 状态管理索引
 * 统一导出仪表盘相关的所有store
 */

import * as dashboardStore from './dashboard-store';

export {
  dashboardStore
};

export const {
  useDashboardStore
} = dashboardStore;

export default dashboardStore; 