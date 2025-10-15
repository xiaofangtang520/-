/**
 * 管理员合作伙伴应用模块独立服务
 */

try {
  const express = require('express');
  const app = express();
  
  // 尝试加载路由
  let router;
  try {
    router = require('./routes');
    console.log('已成功加载管理员合作伙伴应用路由');
  } catch (error) {
    console.error('加载管理员合作伙伴应用路由失败:', error.message);
    // 创建备用路由
    router = express.Router();
    router.get('/status', (req, res) => {
      try {
        res.status(200).json({ 
          status: 'online', 
          message: '管理员合作伙伴应用服务正常运行(备用路由)' 
        });
      } catch (err) {
        console.error('处理请求失败:', err);
        res.status(500).json({ status: 'error', message: '服务内部错误' });
      }
    });
  }

  // 配置中间件
  try {
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
  } catch (error) {
    console.error('配置中间件失败:', error);
  }

  // 添加健康检查路由
  try {
    router.get('/status', (req, res) => {
      try {
        res.status(200).json({ status: 'online', message: '管理员合作伙伴应用服务正常运行' });
      } catch (err) {
        console.error('状态路由错误:', err);
        res.status(500).json({ status: 'error', message: '服务内部错误' });
      }
    });
  } catch (error) {
    console.error('添加健康检查路由失败:', error);
  }

  // 注册路由
  try {
    app.use('/api/admPApp', router);
  } catch (error) {
    console.error('注册路由失败:', error);
  }

  // 404处理
  try {
    app.use((req, res) => {
      res.status(404).json({ status: 'fail', message: '路径不存在' });
    });
  } catch (error) {
    console.error('注册404处理失败:', error);
  }

  // 错误处理中间件
  try {
    app.use((err, req, res, next) => {
      console.error('管理员合作伙伴应用服务错误:', err);
      res.status(500).json({
        status: 'error',
        message: '服务器内部错误',
        error: err.message
      });
    });
  } catch (error) {
    console.error('注册错误处理中间件失败:', error);
  }

  // 启动服务器
  try {
    const port = process.env.ADMPAPP_PORT || 3012;
    app.listen(port, () => {
      console.log('admPApp 独立服务运行在端口 ' + port);
    });
  } catch (error) {
    console.error('启动服务器失败:', error);
  }
} catch (error) {
  console.error('管理员合作伙伴应用服务启动失败:', error);
} 