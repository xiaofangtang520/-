// 一键创建 app_market 表并导入初始数据
// 用法：node appMktInitAppMarketTable.js

const mysql = require('mysql2/promise');
const config = require('../config/appMktConfig');

// 数据库连接配置，引用配置文件
const dbConfig = {
  host: config.db.host,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  port: config.db.port,
};

// 初始数据
const apps = [
  {
    app_name: '王者荣耀',
    app_icon: '/assets/icons/wzry.png',
    app_desc: '竞技·MOBA·自走棋',
    app_category: '竞技',
    app_tags: 'MOBA,自走棋',
  },
  {
    app_name: '巨兽战场-猛兽新纪元',
    app_icon: '/assets/icons/jszc.png',
    app_desc: 'SLG·策略·恐龙',
    app_category: 'SLG',
    app_tags: '策略,恐龙',
  },
  {
    app_name: '蛋仔派对',
    app_icon: '/assets/icons/dzpd.png',
    app_desc: '派对游戏·休闲·卡通',
    app_category: '派对',
    app_tags: '休闲,卡通',
  },
  {
    app_name: '和平精英',
    app_icon: '/assets/icons/hpjy.png',
    app_desc: '竞技·吃鸡·FPS',
    app_category: 'FPS',
    app_tags: '吃鸡,FPS',
  },
  {
    app_name: '我的世界：移动版',
    app_icon: '/assets/icons/wdsj.png',
    app_desc: '沙盒',
    app_category: '沙盒',
    app_tags: '沙盒',
  },
  {
    app_name: '三角洲行动-全新版本',
    app_icon: '/assets/icons/sjzx.png',
    app_desc: 'FPS·射击·写实',
    app_category: 'FPS',
    app_tags: '射击,写实',
  },
  {
    app_name: '迷你世界',
    app_icon: '/assets/icons/mnshijie.png',
    app_desc: '沙盒·创造',
    app_category: '沙盒',
    app_tags: '创造',
  },
];

async function initAppMarketTable() {
  const conn = await mysql.createConnection(dbConfig);
  try {
    // 检查表是否存在
    const [rows] = await conn.execute("SHOW TABLES LIKE 'app_market'");
    if (rows.length > 0) {
      console.log('表 app_market 已存在，跳过创建和导入。');
      return;
    }

    // 创建表
    await conn.execute(`
      CREATE TABLE app_market (
        id BIGINT PRIMARY KEY AUTO_INCREMENT,
        app_name VARCHAR(100) NOT NULL,
        app_icon VARCHAR(255),
        app_desc VARCHAR(255),
        app_category VARCHAR(50),
        app_tags VARCHAR(100),
        app_status TINYINT DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('表 app_market 创建成功');

    // 插入初始数据
    for (const app of apps) {
      await conn.execute(
        'INSERT INTO app_market (app_name, app_icon, app_desc, app_category, app_tags) VALUES (?, ?, ?, ?, ?)',
        [app.app_name, app.app_icon, app.app_desc, app.app_category, app.app_tags]
      );
    }
    console.log('初始数据导入成功');
  } catch (err) {
    console.error('操作失败:', err);
  } finally {
    await conn.end();
  }
}

// 兼容命令行直接运行
if (require.main === module) {
  initAppMarketTable();
}

module.exports = initAppMarketTable; 