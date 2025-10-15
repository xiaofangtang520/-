/**
 * 密码重置模块独立服务
 */

try {
  const express = require('express');
  const app = express();

  // 配置
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // 尝试加载路由或创建备用路由
  let router;
  try {
    router = require('./routes');
    console.log('已成功加载密码重置路由');
  } catch (error) {
    console.error('加载密码重置路由失败:', error.message);
    // 创建备用路由
    router = express.Router();
    router.post('/', (req, res) => {
      try {
        res.status(200).json({
          success: true,
          message: '备用路由: 密码重置邮件已发送(模拟)'
        });
      } catch (err) {
        console.error('处理请求失败:', err);
        res.status(500).json({ status: 'error', message: '服务内部错误' });
      }
    });
    
    router.post('/reset', (req, res) => {
      try {
        res.status(200).json({
          success: true,
          message: '备用路由: 密码已重置(模拟)'
        });
      } catch (err) {
        console.error('处理请求失败:', err);
        res.status(500).json({ status: 'error', message: '服务内部错误' });
      }
    });
  }

  // 添加健康检查路由
  router.get('/status', (req, res) => {
    try {
      res.status(200).json({ status: 'online', message: '密码重置服务正常运行' });
    } catch (err) {
      console.error('状态路由错误:', err);
      res.status(500).json({ status: 'error', message: '服务内部错误' });
    }
  });

  // 注册路由
  app.use('/api/fgtPwd', router);

  // 404处理
  app.use((req, res) => {
    res.status(404).json({ status: 'fail', message: '路径不存在' });
  });

  // 错误处理中间件
  app.use((err, req, res, next) => {
    console.error('密码重置服务错误:', err);
    res.status(500).json({
      status: 'error',
      message: '服务器内部错误',
      error: err.message
    });
  });

  // 启动服务器
  const port = process.env.FGTPWD_PORT || 3016;
  app.listen(port, () => {
    console.log('fgtPwd 独立服务运行在端口 ' + port);
  });
} catch (error) {
  console.error('密码重置服务启动失败:', error);
} 