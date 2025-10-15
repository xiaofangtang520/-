/**
 * 仪表盘模块入口文件
 */
import { startDashApp } from './dashApp'

// 定义全局系统日志函数类型
declare global {
  interface Window {
    systemLog: (type: string, message: string, data?: any) => void;
  }
}

// 默认systemLog实现
if (!window.systemLog) {
  window.systemLog = (type: string, message: string, data?: any) => {
    const time = new Date().toISOString();
    data ? console.log(`[${time}][${type}] ${message}`, data) : console.log(`[${time}][${type}] ${message}`);
  };
}

// 记录模块加载信息
console.log(`【仪表盘】模块入口文件加载, 时间: ${new Date().toISOString()}`);
console.log(`【仪表盘】当前URL: ${window.location.href}`);
console.log(`【仪表盘】基础路径: ${window.location.pathname}`);

// 在浏览器环境中启动应用
if (typeof document !== 'undefined') {
  console.log('【仪表盘】检测到浏览器环境，准备添加DOMContentLoaded监听器');
  
  document.addEventListener('DOMContentLoaded', () => {
    console.log('【仪表盘】DOM内容已加载完成，时间:', new Date().toISOString());
    
    try {
      const appElement = document.getElementById('app') || (() => {
        console.log('【仪表盘】找不到app元素，创建新的div#app');
        const el = document.createElement('div');
        el.id = 'app';
        document.body.appendChild(el);
        return el;
      })();
      
      console.log('【仪表盘】找到app元素:', !!appElement, '，准备启动应用');
      
      // 启动应用
      startDashApp('#app');
    } catch (err) {
      console.error('【仪表盘】启动应用时出错:', err);
    }
  });
} else {
  console.warn('【仪表盘】非浏览器环境，跳过应用启动');
} 