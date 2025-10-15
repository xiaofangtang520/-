/**
 * 仪表盘模块入口文件
 */
import { startAdmDashApp } from './admDashApp'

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
    data ? console.log(`[${type}] ${message}`, data) : console.log(`[${type}] ${message}`);
  };
}

// 在浏览器环境中启动应用
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    const appElement = document.getElementById('app') || (() => {
      const el = document.createElement('div');
      el.id = 'app';
      document.body.appendChild(el);
      return el;
    })();
    
    // 启动应用
    startAdmDashApp('#app');
  });
}
