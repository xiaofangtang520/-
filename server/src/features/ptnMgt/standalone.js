const express = require('express');
const app = express();
const router = require('./routes');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/ptnMgt', router);

app.use((req, res) => {
  res.status(404).json({ status: 'fail', message: '路径不存在' });
});

const port = process.env.PTNMGT_PORT || 3020;
app.listen(port, () => {
  console.log('ptnMgt 独立服务运行在端口 ' + port);
}); 