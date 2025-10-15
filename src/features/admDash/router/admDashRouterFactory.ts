import { createRouter, createWebHistory } from 'vue-router'
import admDashRoutes from './index'
import { ADMDASH_MODULE_NAME } from '../admDashConstants'

function getBasePath() {
  try {
    const basePath = `/${ADMDASH_MODULE_NAME}`;
    console.log(`【admDashRouterFactory.ts】基础路径`, basePath);
    console.log(`【admDashRouterFactory.ts】当前URL:`, {
      location: window.location.href,
      pathname: window.location.pathname,
      基础路径: basePath,
      完整路径: window.location.origin + basePath
    });
    return basePath;
  } catch (err) {
    console.error(`【admDashRouterFactory.ts】获取基础路径错误:`, err);
    return '/admDash';
  }
}

export function createAdmDashRouter() {
  try {
    console.log(`【admDashRouterFactory.ts】创建路由实例`, { base: getBasePath() });
    const router = createRouter({
      history: createWebHistory(getBasePath()),
      routes: admDashRoutes
    });
    router.beforeEach((to, from) => {
      try {
        console.log(`【admDashRouterFactory.ts】路由变化`, {
          from: from.fullPath,
          to: to.fullPath,
          params: to.params,
          query: to.query
        });
        return true;
      } catch (routeErr) {
        console.error(`【admDashRouterFactory.ts】路由钩子错误:`, routeErr);
        return true;
      }
    });
    router.onError((error) => {
      console.error(`【admDashRouterFactory.ts】路由错误:`, error);
      if (error.message) {
        console.error(`【admDashRouterFactory.ts】路由错误信息:`, error.message);
      }
      if (error.stack) {
        console.error(`【admDashRouterFactory.ts】路由错误堆栈:`, error.stack);
      }
    });
    setTimeout(() => {
      const currentPath = router.currentRoute.value.path;
      console.log(`【admDashRouterFactory.ts】应用初始化，当前路径: ${currentPath}`);
      if (currentPath === '/' && window.location.pathname.includes('/admin/dash')) {
        const targetPath = window.location.pathname.replace(getBasePath(), '');
        console.log(`【admDashRouterFactory.ts】初始重定向: ${currentPath} => ${targetPath}`);
        router.replace(targetPath);
      }
      console.log('[admDashRouterFactory] 所有路由:', router.getRoutes().map(r => ({
        path: r.path,
        name: r.name,
        children: r.children?.map(c => c.path)
      })));
      console.log('[admDashRouterFactory] 当前路由:', router.currentRoute.value);
    }, 100);
    return router;
  } catch (err) {
    console.error(`【admDashRouterFactory.ts】创建路由错误:`, err);
    throw err;
  }
} 