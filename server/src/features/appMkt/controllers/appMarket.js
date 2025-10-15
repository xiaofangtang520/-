const AppMarket = require('../models/appMarket');

exports.getAppList = async (req, res) => {
  try {
    const { keyword } = req.query;
    let where = {};
    if (keyword) {
      where.app_name = { $like: `%${keyword}%` };
    }
    const apps = await AppMarket.findAll({ where, order: [['id', 'ASC']] });
    res.json({ code: 0, data: apps });
  } catch (err) {
    res.status(500).json({ code: 1, msg: '获取应用列表失败', error: err.message });
  }
}; 