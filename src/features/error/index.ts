import { App } from 'vue';
import { Router } from 'vue-router';
import { initErrorRoutes } from './router';

/**
 * 错误模块install方法
 * 注册错误相关路由和404兜底
 */
export function install(app: App, router: Router) {
  try {
    // 注册错误页面路由
    initErrorRoutes((route: any) => router.addRoute(route));
    // 注册404兜底路由（如果未注册）
    setTimeout(() => {
      if (!router.hasRoute('404')) {
        router.addRoute({
          path: '/:pathMatch(.*)*',
          name: '404',
          redirect: '/error/404'
        });
      }
    }, 200);
    console.log('【错误模块】install完成');
  } catch (e) {
    console.error('【错误模块】install失败', e);
  }
}

export * from './components';
export * from './views'; 