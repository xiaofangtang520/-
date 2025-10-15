import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import { createPinia } from 'pinia'
import AdmDashView from '../views/admDashMainView.vue'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import { createAdmDashRouter } from '../router/admDashRouterFactory'

export function createAdmDashApp() {
  try {
    console.log(`【admDashAppFactory.ts】开始创建应用`);
    const app = createApp(AdmDashView);
    console.log(`【admDashAppFactory.ts】Vue应用实例已创建`);
    let router;
    try {
      router = createAdmDashRouter();
      console.log(`【admDashAppFactory.ts】路由已创建完成`);
    } catch (routerErr) {
      console.error(`【admDashAppFactory.ts】路由创建失败:`, routerErr);
      throw routerErr;
    }
    app.config.errorHandler = (err: any, instance: any, info: string) => {
      console.error(`【admDashAppFactory.ts】Vue全局错误:`, {
        错误消息: err?.message || String(err),
        组件: instance ? '组件实例' : '未知组件',
        信息: info,
        堆栈: err?.stack || '无堆栈信息'
      });
    };
    app.config.warnHandler = (msg: string, instance: any, trace: string) => {
      console.warn(`【admDashAppFactory.ts】Vue警告:`, {
        警告: msg,
        组件: instance ? '组件实例' : '未知组件',
        追踪: trace
      });
    };
    try {
      console.log(`【admDashAppFactory.ts】开始注册插件`);
      app.use(ElementPlus, { locale: zhCn });
      app.use(createPinia());
      app.use(router);
      console.log(`【admDashAppFactory.ts】所有插件注册完成`);
    } catch (pluginErr) {
      console.error(`【admDashAppFactory.ts】插件注册失败:`, pluginErr);
      throw pluginErr;
    }
    return { app, router };
  } catch (err) {
    console.error(`【admDashAppFactory.ts】应用创建失败:`, err);
    throw err;
  }
} 