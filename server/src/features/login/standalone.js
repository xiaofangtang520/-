/**
 * 登录服务极简版
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const port = process.env.LOGIN_PORT || 3001;

// 导入控制器和路由
console.log('准备加载控制器...');
const authController = require('./controllers/loginAuth');
console.log('已加载authController:', Object.keys(authController));

// 直接导入其他控制器，避免通过index.js的可能问题
const userInfoController = require('./controllers/loginUserInfo');
console.log('已加载userInfoController:', Object.keys(userInfoController));

// 打印控制器导出的函数
console.log('验证getUserInfo是否存在:', !!userInfoController.getUserInfo);

// 确保路由中使用正确的控制器函数
const controllers = {
  ...authController,
  ...userInfoController,
  // 确保关键函数存在
  getUserInfo: userInfoController.getUserInfo
};

// 验证合并后的控制器
console.log('合并后的controllers包含:', Object.keys(controllers));
console.log('合并后getUserInfo是否存在:', !!controllers.getUserInfo);

// 加载路由，但使用我们确认过的controllers替换原有导入
const loginRouter = require('./routes/login');

// 基础中间件
app.use(cors());
app.use(express.json());

// 记录所有请求的中间件
app.use((req, res, next) => {
  console.log(`=== 请求日志 [${new Date().toISOString()}] ===`);
  console.log(`请求方法: ${req.method}`);
  console.log(`请求路径: ${req.path}`);
  console.log(`请求头: ${JSON.stringify(req.headers)}`);
  if (req.method !== 'GET') {
    console.log(`请求体: ${JSON.stringify(req.body)}`);
  }
  console.log('=== 请求日志结束 ===');
  next();
});

// 静态文件服务 - 提供前端构建的静态文件
const distPath = path.resolve(__dirname, '../../../../dist/login');
app.use('/login', express.static(distPath));

// 创建直接处理前端特定请求的路由
const directRouter = express.Router();

// 添加前端需要的路由
directRouter.get('/login/status', (req, res) => {
  console.log('【状态检查】接收到状态检查请求');
  res.json({ status: 'active', serverTime: new Date().toISOString() });
  console.log('【状态检查】已返回状态信息');
});

// 使用现有的控制器处理登录请求
directRouter.post('/auth/login', (req, res, next) => {
  console.log('【验证】处理登录请求');
  try {
    // 添加详细的错误处理
    authController.login(req, res, (err) => {
      if (err) {
        console.error('【登录错误】处理登录请求时发生错误:', err);
        res.status(500).json({
          success: false,
          message: err.message || '处理登录请求时发生错误',
          error: err.message,
          stack: err.stack
        });
      } else {
        next();
      }
    });
  } catch (error) {
    console.error('【登录错误捕获】', error);
    res.status(500).json({
      success: false,
      message: '处理登录请求时发生错误',
      error: error.message,
      stack: error.stack
    });
  }
});

// 定义一个临时的查看所有路由的端点，方便调试
directRouter.get('/routes-debug', (req, res) => {
  const routes = [];
  
  // 遍历Express的路由堆栈
  app._router.stack.forEach((middleware) => {
    if(middleware.route) { // routes registered directly on the app
      routes.push({
        path: middleware.route.path,
        methods: Object.keys(middleware.route.methods)
      });
    } else if(middleware.name === 'router') { // router middleware
      middleware.handle.stack.forEach((handler) => {
        if(handler.route) {
          routes.push({
            path: handler.route.path,
            methods: Object.keys(handler.route.methods)
          });
        }
      });
    }
  });
  
  res.json(routes);
});

// 添加一个JWT配置检查路由
directRouter.get('/config-debug', (req, res) => {
  try {
    const config = require('./config');
    // 去除敏感信息
    const safeConfig = {
      ...config,
      jwt: {
        algorithm: config.jwt.algorithm,
        issuer: config.jwt.issuer,
        accessToken: {
          expiresIn: config.jwt.accessToken.expiresIn,
          type: config.jwt.accessToken.type
        },
        refreshToken: {
          expiresIn: config.jwt.refreshToken.expiresIn
        }
      }
    };
    res.json({
      success: true,
      config: safeConfig
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取配置信息失败',
      error: error.message
    });
  }
});

// 挂载直接处理路由
app.use('/api', directRouter);
console.log('已挂载直接处理路由: /api/login/status, /api/auth/login');

// 手动注册用户信息路由，确保getUserInfo正确使用
const userRouter = express.Router();
userRouter.get('/current-user', (req, res, next) => {
  console.log('Debug: 进入/current-user路由');
  if (controllers.getUserInfo) {
    controllers.getUserInfo(req, res, next);
  } else {
    res.status(500).json({message: 'getUserInfo函数未定义'});
  }
});

// 注册完整的登录路由 - 包括我们手动定义的路由
app.use('/api/login', loginRouter);
app.use('/api/user', userRouter);
console.log('已注册完整登录路由: /api/login');
console.log('已注册用户信息路由: /api/user/current-user');

// 尝试加载其他路由
try {
  const router = require('./routes');
  app.use('/api', router);
  
  console.log('API路由加载成功，监听路径: /api');
} catch (err) {
  console.error('标准路由加载失败，仅使用直接处理路由', err);
}

// 全局错误处理中间件
app.use((err, req, res, next) => {
  console.error('【全局错误处理】捕获到错误:', err);
  
  res.status(err.status || 500).json({
    success: false,
    message: err.message || '服务器内部错误',
    error: err.message,
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack
  });
});

// 健康检查
app.get('/health', (req, res) => {
  res.status(204).end();
});

// 对于其他所有请求，返回index.html (SPA支持)
app.get('*', (req, res) => {
  console.log(`【通配路由】返回SPA首页: ${req.path}`);
  res.sendFile(path.join(distPath, 'index.html'));
});

// 启动
app.listen(port, () => {
  console.log(`===========================================`);
  console.log(`登录服务已启动，监听端口 ${port}`);
  console.log(`提供API: /api/login/status, /api/auth/login`);
  console.log(`===========================================`);
  
  // 准备就绪信号 - 用于PM2 wait_ready特性
  if (process.send) {
    console.log('发送ready信号到PM2');
    process.send('ready');
  }
}); 