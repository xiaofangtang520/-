/**
 * 登录模块应用创建
 */
import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import { createPinia } from 'pinia'
import LoginView from './views/loginLoginView.vue'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import { LOGIN_DEFAULT_ROUTE, LOGIN_ROUTE_PATH, LOGIN_MODULE_NAME } from './loginConstants'
import { safeLoginRoutes } from './router/loginrouter'

// 获取基础路径
function getBasePath() {
  try {
    const basePath = `/${LOGIN_MODULE_NAME}`;
    console.log(`【loginApp.ts】基础路径`, basePath);
    // 添加更多详细调试日志
    console.log(`【loginApp.ts】当前URL:`, {
      location: window.location.href,
      pathname: window.location.pathname,
      基础路径: basePath,
      完整路径: window.location.origin + basePath
    });
    return basePath;
  } catch (err) {
    console.error(`【loginApp.ts】获取基础路径错误:`, err);
    return '/login'; // 提供默认值
  }
}

// 创建路由
export function createLoginRouter() {
  try {
    console.log(`【loginApp.ts】创建路由实例`, { base: getBasePath() });
    
    const router = createRouter({
      history: createWebHistory(getBasePath()),
      routes: safeLoginRoutes // 使用从router/index.ts导入的路由配置
    });
    
    // 记录路由变化
    router.beforeEach((to, from) => {
      try {
        console.log(`【loginApp.ts】路由变化`, { 
          from: from.fullPath, 
          to: to.fullPath,
          params: to.params,
          query: to.query
        });
        return true;
      } catch (routeErr) {
        console.error(`【loginApp.ts】路由钩子错误:`, routeErr);
        return true; // 确保导航仍然继续
      }
    });
    
    // 添加路由解析错误处理
    router.onError((error) => {
      console.error(`【loginApp.ts】路由错误:`, error);
      // 尝试获取具体错误信息
      if (error.message) {
        console.error(`【loginApp.ts】路由错误信息:`, error.message);
      }
      if (error.stack) {
        console.error(`【loginApp.ts】路由错误堆栈:`, error.stack);
      }
    });
    
    return router;
  } catch (err) {
    console.error(`【loginApp.ts】创建路由错误:`, err);
    throw err; // 路由创建失败需要抛出错误
  }
}

// 创建应用实例
export function createLoginApp() {
  try {
    console.log(`【loginApp.ts】开始创建应用`);
    
    // 使用简单的根组件，不直接引用LoginView
    const app = createApp({
      template: '<router-view></router-view>',
      setup() {
        console.log('【loginApp.ts】根组件setup执行');
      }
    });
    console.log(`【loginApp.ts】Vue应用实例已创建`);
    
    // 创建路由
    let router;
    try {
      router = createLoginRouter();
      console.log(`【loginApp.ts】路由已创建完成`);
    } catch (routerErr) {
      console.error(`【loginApp.ts】路由创建失败:`, routerErr);
      throw routerErr;
    }
    
    // 注册全局错误处理器
    app.config.errorHandler = (err: any, instance: any, info: string) => {
      console.error(`【loginApp.ts】Vue全局错误:`, {
        错误消息: err?.message || String(err),
        组件: instance ? '组件实例' : '未知组件',
        信息: info,
        堆栈: err?.stack || '无堆栈信息'
      });
    };
    
    // 注册warnHandler捕获警告
    app.config.warnHandler = (msg: string, instance: any, trace: string) => {
      console.warn(`【loginApp.ts】Vue警告:`, {
        警告: msg,
        组件: instance ? '组件实例' : '未知组件',
        追踪: trace
      });
    };
    
    // 注册插件
    try {
      console.log(`【loginApp.ts】开始注册插件`);
      app.use(ElementPlus, { locale: zhCn });
      app.use(createPinia());
      app.use(router);
      console.log(`【loginApp.ts】所有插件注册完成`);
    } catch (pluginErr) {
      console.error(`【loginApp.ts】插件注册失败:`, pluginErr);
      throw pluginErr;
    }
    
    return { app, router };
  } catch (err) {
    console.error(`【loginApp.ts】应用创建失败:`, err);
    throw err;
  }
}

// 启动应用函数
export function startLoginApp(el = '#app') {
  try {
    console.log(`【loginApp.ts】开始启动应用`, { mountElement: el });
    
    try {
      const { app, router } = createLoginApp();
      console.log(`【loginApp.ts】应用创建成功，准备挂载`);
      
      // 验证根元素是否存在
      if (!document.querySelector(el)) {
        console.error(`【loginApp.ts】挂载失败: 找不到目标元素`, { selector: el });
        // 创建一个元素以确保可以挂载
        const appDiv = document.createElement('div');
        appDiv.id = 'app';
        document.body.appendChild(appDiv);
        console.log(`【loginApp.ts】已创建缺失的挂载元素`);
      }
      
      // 直接尝试加载LoginView组件，确认是否可用
      console.log(`【loginApp.ts】尝试直接导入登录视图组件`);
      try {
        // 已经在顶部导入，这里检查是否可用
        if (LoginView) {
          console.log(`【loginApp.ts】登录视图组件已成功导入`);
          // 强制确认组件内容
          console.log(`【loginApp.ts】登录视图组件内容检查:`, {
            template: !!LoginView.template || '使用SFC渲染',
            setup: !!LoginView.setup || '组件已定义setup',
            组件名: LoginView.__name || LoginView.name || '未知组件名'
          });
        }
      } catch (viewErr) {
        console.error(`【loginApp.ts】登录视图组件导入失败:`, viewErr);
      }
      
      // 确保路由组件可用
      console.log(`【loginApp.ts】检查路由配置:`, {
        路由数量: router.getRoutes().length,
        路由列表: router.getRoutes().map(r => ({
          路径: r.path,
          名称: r.name,
          组件: r.components?.default ? '已定义' : '未定义'
        }))
      });
      
      console.log(`【loginApp.ts】检查路由组件:`, {
        当前路由: router.currentRoute.value.path,
        组件: router.currentRoute.value.matched[0]?.components?.default ? '已定义' : '未定义',
        匹配路由: router.currentRoute.value.matched.map(m => m.path)
      });
      
      app.mount(el);
      console.log(`【loginApp.ts】应用挂载完成`, { 
        currentRoute: router.currentRoute.value.fullPath,
        appMounted: true
      });
      
      // 挂载后检查DOM
      setTimeout(() => {
        try {
          const appElement = document.querySelector(el);
          console.log(`【loginApp.ts】挂载后DOM检查:`, {
            appElement存在: !!appElement,
            子元素数量: appElement?.children?.length || 0,
            内容: appElement?.innerHTML?.substring(0, 100) || '无内容',
            视图存在: !!document.querySelector('.login-view')
          });
        } catch (domErr) {
          console.error(`【loginApp.ts】DOM检查错误:`, domErr);
        }
      }, 100);
      
      return app;
    } catch (error) {
      console.error(`【loginApp.ts】应用启动失败:`, {
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined
      });
      throw error;
    }
  } catch (fatalError) {
    console.error(`【loginApp.ts】严重错误，无法启动应用:`, fatalError);
    // 确保错误被传播出去，可以被全局错误处理器捕获
    throw fatalError;
  }
}
