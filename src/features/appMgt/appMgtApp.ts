/**
 * 应用管理模块应用创建
 */
import { createApp } from 'vue'
// @ts-ignore
import { createRouter, createWebHistory } from 'vue-router'
// @ts-ignore
import ElementPlus from 'element-plus'
// @ts-ignore
import 'element-plus/dist/index.css'

// 应用组件和路由
import AppMgtMainView from './views/appMgtMainView.vue'

/**
 * 创建路由实例
 */
export function createAppMgtRouter() {
  try {
    console.log('【应用管理】创建路由实例');
    const router = createRouter({
      history: createWebHistory('/appMgt/'),
      routes: [
        {
          path: '/',
          name: 'appMgtMainView',
          component: AppMgtMainView
        }
      ]
    });
    console.log('【应用管理】路由实例创建成功');
    return router;
  } catch (error) {
    console.error('【应用管理】创建路由实例失败', error);
    throw error;
  }
}

/**
 * 创建应用实例
 */
export function createAppMgtApp(rootComponent = AppMgtMainView) {
  try {
    console.log('【应用管理】创建应用实例');
    const app = createApp(rootComponent);
    
    try {
      // 注册全局插件
      console.log('【应用管理】注册ElementPlus插件');
      app.use(ElementPlus);
    } catch (pluginError) {
      console.error('【应用管理】插件注册失败', pluginError);
    }
    
    // 添加全局错误处理
    app.config.errorHandler = (err, instance, info) => {
      console.error(`【应用管理】应用管理模块运行时错误: ${info}`, err);
      console.error('【应用管理】应用管理模块错误:', err);
    };
    
    console.log('【应用管理】应用实例创建成功');
    return app;
  } catch (error) {
    console.error('【应用管理】创建应用实例失败', error);
    throw error;
  }
}

/**
 * 启动应用
 */
export function startAppMgt(selector: string) {
  try {
    console.log(`【应用管理】应用管理模块启动中... 挂载目标: ${selector}`);
    
    // 创建路由和应用实例
    let router, app;
    try {
      router = createAppMgtRouter();
      console.log('【应用管理】路由创建成功');
    } catch (routerError) {
      console.error('【应用管理】路由创建失败', routerError);
      throw routerError;
    }
    
    try {
      app = createAppMgtApp();
      console.log('【应用管理】应用创建成功');
    } catch (appError) {
      console.error('【应用管理】应用创建失败', appError);
      throw appError;
    }
    
    try {
      // 注册路由
      console.log('【应用管理】注册路由到应用');
      app.use(router);
    } catch (useRouterError) {
      console.error('【应用管理】注册路由失败', useRouterError);
      throw useRouterError;
    }
    
    try {
      // 挂载应用
      console.log(`【应用管理】挂载应用到 ${selector}`);
      app.mount(selector);
    } catch (mountError) {
      console.error(`【应用管理】挂载应用失败: ${selector}`, mountError);
      throw mountError;
    }
    
    console.log('【应用管理】应用管理模块启动完成');
    return { app, router };
  } catch (error) {
    console.error('【应用管理】应用管理模块启动失败', error);
    console.error('应用管理模块启动失败:', error);
    throw error;
  }
} 