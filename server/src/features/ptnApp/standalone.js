const express = require('express');
const app = express();
const router = require('./routes');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/ptnApp', router);

app.use((req, res) => {
  res.status(404).json({ status: 'fail', message: '路径不存在' });
});

const port = process.env.PTNAPP_PORT || 3019;
app.listen(port, () => {
  console.log('ptnApp 独立服务运行在端口 ' + port);
}); 