/**
 * 登录模块独立加载器
 * 用于确保登录模块可以独立加载，不受其他模块影响
 */
import { Router } from 'vue-router';
import { App } from 'vue';
import loginRoutes from '../router/loginrouter';
import { createPinia } from 'pinia';
import { useCommonAuthStore } from '../store/loginAuthStore';
import ElementPlus from 'element-plus';
// @ts-ignore - 忽略这个模块的类型检查
import zhCn from 'element-plus/dist/locale/zh-cn.mjs';
import * as ElementPlusIconsVue from '@element-plus/icons-vue';
import 'element-plus/dist/index.css';

/**
 * 注册登录模块的路由
 * @param router Vue Router实例
 */
export function registerLoginRoutes(router: Router): void {
  try {
    const existingRoute = router.hasRoute('Login');
    console.log('【登录模块】检查Login路由是否已存在:', existingRoute);
    if (existingRoute) {
      console.log('【登录模块】路由已注册，跳过');
      return;
    }
    
    // 注册登录路由
    loginRoutes.forEach(route => {
      console.log('【登录模块】添加路由:', route);
      router.addRoute(route);
    });
    
    console.log('【登录模块】路由注册成功');
  } catch (error) {
    console.error('【登录模块】路由注册失败:', error);
    // 路由注册失败不影响应用其他部分
  }
}

/**
 * 初始化登录模块
 * @param app Vue App实例
 * @param router Vue Router实例
 */
export function initLoginModule(app: App, router: Router): void {
  console.log('【登录模块】开始安装', { app, router });
  
  // 1. 注册必要的插件
  try {
    // 如果没有注册过Pinia，则注册
    if (!app['_context'].provides['pinia']) {
      const pinia = createPinia();
      app.use(pinia);
      console.log('【登录模块】注册Pinia状态管理');
    }
  
    // 注册ElementPlus (如果没有全局注册)
    if (!app['_context'].components['ElButton']) {
      app.use(ElementPlus, {
        locale: zhCn,
        size: 'default'
      });
      
      // 注册Element Plus图标
      for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
        app.component(key, component);
      }
      console.log('【登录模块】注册ElementPlus组件库');
    }
  } catch (error) {
    console.error('【登录模块】插件注册失败:', error);
  }
  
  // 2. 注册登录路由
  console.log('【登录模块】准备注册路由...');
  registerLoginRoutes(router);
  // 强制刷新当前路由，确保动态路由生效
  if (router && router.replace) {
    console.log('【登录模块】强制刷新当前路由以激活动态路由');
    router.replace(router.currentRoute.value.fullPath);
  }
  console.log('【登录模块】路由注册调用完成');
  
  // 3. 初始化登录状态
  try {
    const authStore = useCommonAuthStore();
    authStore.initialize();
    console.log('【登录模块】初始化认证状态');
  } catch (error) {
    console.error('【登录模块】初始化认证状态失败:', error);
  }
  
  console.log('【登录模块】初始化完成');
}

/**
 * 卸载登录模块
 * @param router Vue Router实例
 */
export function unloadLoginModule(router: Router): void {
  // 移除路由
  try {
    if (router.hasRoute('Login')) {
      router.removeRoute('Login');
    }
    console.log('【登录模块】已卸载');
  } catch (error) {
    console.error('【登录模块】卸载失败:', error);
  }
} 