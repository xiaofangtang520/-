import errorRoutes from './errorrouter';

/**
 * 初始化错误页面模块路由
 * 用于模块外部调用，确保模块路由注册时能捕获异常
 */
export function initErrorRoutes(addRoute: (route: any) => void): boolean {
  try {
    errorRoutes.forEach(route => {
      addRoute(route);
    });
    console.log('【错误页面模块】路由注册成功');
    return true;
  } catch (error) {
    console.error('【错误页面模块】路由注册失败', error);
    return false;
  }
}

export default errorRoutes; 