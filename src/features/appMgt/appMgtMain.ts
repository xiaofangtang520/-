/**
 * 应用管理模块入口文件
 */
import { startAppMgt } from './appMgtApp'

// 在浏览器环境中启动应用
if (typeof document !== 'undefined') {
  try {
    console.log('【应用管理】初始化模块入口');
    
    document.addEventListener('DOMContentLoaded', () => {
      try {
        console.log('【应用管理】DOM内容已加载，准备启动应用');
        
        // 确保存在app元素
        let appElement;
        try {
          appElement = document.getElementById('app');
          if (!appElement) {
            console.log('【应用管理】未找到app元素，创建新元素');
            appElement = document.createElement('div');
            appElement.id = 'app';
            document.body.appendChild(appElement);
          }
        } catch (domError) {
          console.error('【应用管理】处理DOM元素失败', domError);
          // 创建一个备用元素
          appElement = document.createElement('div');
          appElement.id = 'app';
          document.body.appendChild(appElement);
        }
        
        // 启动应用
        try {
          console.log('【应用管理】挂载到 #app 元素');
          startAppMgt('#app');
        } catch (startError) {
          console.error('【应用管理】启动应用失败', startError);
        }
      } catch (domLoadedError) {
        console.error('【应用管理】DOM加载事件处理失败', domLoadedError);
      }
    });
    
    // 添加全局错误处理
    window.addEventListener('error', (event) => {
      console.error('【应用管理】捕获到全局错误', {
        message: event.message,
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
        error: event.error
      });
    });
    
    // 处理未捕获的Promise拒绝
    window.addEventListener('unhandledrejection', (event) => {
      console.error('【应用管理】未处理的Promise拒绝', event.reason);
    });
  } catch (error) {
    console.error('【应用管理】入口模块初始化失败', error);
  }
} 