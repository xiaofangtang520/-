/**
 * 应用管理模块应用创建
 */
import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import { createPinia } from 'pinia'
import { AdmAppMainView } from './views'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import { ADMAPP_DEFAULT_ROUTE, ADMAPP_ROUTE_PATH, ADMAPP_MODULE_NAME } from './admAppConstants'
import admAppRoutes from './router'

// 获取基础路径
function getBasePath() {
  try {
    const basePath = `/${ADMAPP_MODULE_NAME}`;
    console.log(`【admAppApp.ts】基础路径`, basePath);
    // 添加更多详细调试日志
    console.log(`【admAppApp.ts】当前URL:`, {
      location: window.location.href,
      pathname: window.location.pathname,
      基础路径: basePath,
      完整路径: window.location.origin + basePath
    });
    return basePath;
  } catch (err) {
    console.error(`【admAppApp.ts】获取基础路径错误:`, err);
    return '/admApp'; // 提供默认值
  }
}

// 创建路由
export function createAdmAppRouter() {
  try {
    console.log(`【admAppApp.ts】创建路由实例`, { base: getBasePath() });
    
    const router = createRouter({
      history: createWebHistory(getBasePath()),
      routes: admAppRoutes // 使用从router/index.ts导入的路由配置
    });
    
    // 记录路由变化
    router.beforeEach((to, from) => {
      try {
        console.log(`【admAppApp.ts】路由变化`, { 
          from: from.fullPath, 
          to: to.fullPath,
          params: to.params,
          query: to.query
        });
        return true;
      } catch (routeErr) {
        console.error(`【admAppApp.ts】路由钩子错误:`, routeErr);
        return true; // 确保导航仍然继续
      }
    });
    
    // 添加路由解析错误处理
    router.onError((error) => {
      console.error(`【admAppApp.ts】路由错误:`, error);
      // 尝试获取具体错误信息
      if (error.message) {
        console.error(`【admAppApp.ts】路由错误信息:`, error.message);
      }
      if (error.stack) {
        console.error(`【admAppApp.ts】路由错误堆栈:`, error.stack);
      }
    });

    // 确保初始导航到正确路径
    setTimeout(() => {
      const currentPath = router.currentRoute.value.path;
      console.log(`【admAppApp.ts】应用初始化，当前路径: ${currentPath}`);
      
      // 如果当前在根路径，并且URL包含admin/app，则导航到正确的路径
      if (currentPath === '/' && window.location.pathname.includes('/admin/app')) {
        const targetPath = window.location.pathname.replace(getBasePath(), '');
        console.log(`【admAppApp.ts】初始重定向: ${currentPath} => ${targetPath}`);
        router.replace(targetPath);
      }
      // 新增：打印所有路由和当前路由
      console.log('[router] 所有路由:', router.getRoutes().map(r => ({
        path: r.path,
        name: r.name,
        children: r.children?.map(c => c.path)
      })));
      console.log('[router] 当前路由:', router.currentRoute.value);
    }, 100);
    
    return router;
  } catch (err) {
    console.error(`【admAppApp.ts】创建路由错误:`, err);
    throw err; // 路由创建失败需要抛出错误
  }
}

// 创建应用实例
export function createAdmAppApp() {
  try {
    console.log(`【admAppApp.ts】开始创建应用`);
    
    // 直接用 AdmAppMainView 作为根组件
    const app = createApp(AdmAppMainView);
    console.log(`【admAppApp.ts】Vue应用实例已创建`);
    
    // 创建路由
    let router;
    try {
      router = createAdmAppRouter();
      console.log(`【admAppApp.ts】路由已创建完成`);
    } catch (routerErr) {
      console.error(`【admAppApp.ts】路由创建失败:`, routerErr);
      throw routerErr;
    }
    
    // 注册全局错误处理器
    app.config.errorHandler = (err: any, instance: any, info: string) => {
      console.error(`【admAppApp.ts】Vue全局错误:`, {
        错误消息: err?.message || String(err),
        组件: instance ? '组件实例' : '未知组件',
        信息: info,
        堆栈: err?.stack || '无堆栈信息'
      });
    };
    
    // 注册warnHandler捕获警告
    app.config.warnHandler = (msg: string, instance: any, trace: string) => {
      console.warn(`【admAppApp.ts】Vue警告:`, {
        警告: msg,
        组件: instance ? '组件实例' : '未知组件',
        追踪: trace
      });
    };
    
    // 注册插件
    try {
      console.log(`【admAppApp.ts】开始注册插件`);
      app.use(ElementPlus, { locale: zhCn });
      app.use(createPinia());
      app.use(router);
      console.log(`【admAppApp.ts】所有插件注册完成`);
    } catch (pluginErr) {
      console.error(`【admAppApp.ts】插件注册失败:`, pluginErr);
      throw pluginErr;
    }
    
    return { app, router };
  } catch (err) {
    console.error(`【admAppApp.ts】应用创建失败:`, err);
    throw err;
  }
}

// 启动应用函数
export function startAdmAppApp(el = '#app') {
  try {
    console.log(`【admAppApp.ts】开始启动应用`, { mountElement: el });
    
    try {
      const { app, router } = createAdmAppApp();
      console.log(`【admAppApp.ts】应用创建成功，准备挂载`);
      
      // 验证根元素是否存在
      if (!document.querySelector(el)) {
        console.error(`【admAppApp.ts】挂载失败: 找不到目标元素`, { selector: el });
        // 创建一个元素以确保可以挂载
        const appDiv = document.createElement('div');
        appDiv.id = 'app';
        document.body.appendChild(appDiv);
        console.log(`【admAppApp.ts】已创建缺失的挂载元素`);
      }
      
      // 直接尝试加载AdmAppView组件，确认是否可用
      console.log(`【admAppApp.ts】尝试直接导入应用管理视图组件`);
      try {
        // 已经在顶部导入，这里检查是否可用
        if (AdmAppMainView) {
          console.log(`【admAppApp.ts】应用管理视图组件已成功导入`);
          // 强制确认组件内容
          console.log(`【admAppApp.ts】应用管理视图组件内容检查:`, {
            template: !!AdmAppMainView.template || '使用SFC渲染',
            setup: !!AdmAppMainView.setup || '组件已定义setup',
            组件名: AdmAppMainView.__name || AdmAppMainView.name || '未知组件名'
          });
        }
      } catch (viewErr) {
        console.error(`【admAppApp.ts】应用管理视图组件导入失败:`, viewErr);
      }
      
      // 确保路由组件可用
      console.log(`【admAppApp.ts】检查路由配置:`, {
        路由数量: router.getRoutes().length,
        路由列表: router.getRoutes().map(r => ({
          路径: r.path,
          名称: r.name,
          组件: r.components?.default ? '已定义' : '未定义'
        }))
      });
      
      console.log(`【admAppApp.ts】检查路由组件:`, {
        当前路由: router.currentRoute.value.path,
        组件: router.currentRoute.value.matched[0]?.components?.default ? '已定义' : '未定义',
        匹配路由: router.currentRoute.value.matched.map(m => m.path)
      });
      
      app.mount(el);
      console.log(`【admAppApp.ts】应用挂载完成`, { 
        currentRoute: router.currentRoute.value.fullPath,
        appMounted: true
      });
      
      // 新增：打印#app.innerHTML
      setTimeout(() => {
        const appElement = document.querySelector(el);
        console.log('[app] #app.innerHTML:', appElement?.innerHTML);
      }, 200);
      
      return app;
    } catch (error) {
      console.error(`【admAppApp.ts】应用启动失败:`, {
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined
      });
      throw error;
    }
  } catch (fatalError) {
    console.error(`【admAppApp.ts】严重错误，无法启动应用:`, fatalError);
    // 确保错误被传播出去，可以被全局错误处理器捕获
    throw fatalError;
  }
}