/**
 * 仪表盘模块应用创建
 */
import { createAdmDashApp } from './utils/admDashAppFactory'
import { createAdmDashRouter } from './router/admDashRouterFactory'

export function startAdmDashApp(el = '#app') {
  try {
    console.log(`【admDashApp.ts】开始启动应用`, { mountElement: el });
    try {
      const { app, router } = createAdmDashApp();
      console.log(`【admDashApp.ts】应用创建成功，准备挂载`);
      if (!document.querySelector(el)) {
        console.error(`【admDashApp.ts】挂载失败: 找不到目标元素`, { selector: el });
        const appDiv = document.createElement('div');
        appDiv.id = 'app';
        document.body.appendChild(appDiv);
        console.log(`【admDashApp.ts】已创建缺失的挂载元素`);
      }
      console.log(`【admDashApp.ts】检查路由配置:`, {
        路由数量: router.getRoutes().length,
        路由列表: router.getRoutes().map(r => ({
          路径: r.path,
          名称: r.name,
          组件: r.components?.default ? '已定义' : '未定义'
        }))
      });
      console.log(`【admDashApp.ts】检查路由组件:`, {
        当前路由: router.currentRoute.value.path,
        组件: router.currentRoute.value.matched[0]?.components?.default ? '已定义' : '未定义',
        匹配路由: router.currentRoute.value.matched.map(m => m.path)
      });
      app.mount(el);
      console.log(`【admDashApp.ts】应用挂载完成`, { 
        currentRoute: router.currentRoute.value.fullPath,
        appMounted: true
      });
      setTimeout(() => {
        const appElement = document.querySelector(el);
        console.log('[app] #app.innerHTML:', appElement?.innerHTML);
      }, 200);
      return app;
    } catch (error) {
      console.error(`【admDashApp.ts】应用启动失败:`, {
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined
      });
      throw error;
    }
  } catch (fatalError) {
    console.error(`【admDashApp.ts】严重错误，无法启动应用:`, fatalError);
    throw fatalError;
  }
}

export { createAdmDashApp, createAdmDashRouter }