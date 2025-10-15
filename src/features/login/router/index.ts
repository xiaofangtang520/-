/**
 * 登录模块路由索引
 * 仅作引用，不包含处理逻辑
 */

import { safeLoginRoutes, safeLazyLoad } from './loginrouter';
import { initLoginRoutes } from '../utils/loginRouteUtils';

// 导出路由定义
export default safeLoginRoutes;

// 导出所有API
export {
  safeLoginRoutes,
  safeLazyLoad,
  initLoginRoutes
};
