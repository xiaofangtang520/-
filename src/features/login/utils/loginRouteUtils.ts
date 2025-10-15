/**
 * 登录模块路由工具函数
 */
import { safeLoginRoutes } from '../router/loginrouter';

/**
 * 初始化登录模块路由
 * 用于模块外部调用，确保模块路由注册时能捕获异常
 */
export function initLoginRoutes(addRoute: (route: any) => void): boolean {
  try {
    safeLoginRoutes.forEach(route => {
      addRoute(route);
    });
    console.log('【登录模块】路由注册成功');
    return true;
  } catch (error) {
    console.error('【登录模块】路由注册失败', error);
    return false;
  }
} 