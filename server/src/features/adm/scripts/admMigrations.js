const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  dialect: 'mysql',
  logging: false
});

async function runMigrations() {
  try {
    // 测试连接
    await sequelize.authenticate();
    console.log('数据库连接成功！\n');

    // 执行所有迁移
    const migrations = [
      require('../../../migrations/20240415_create_login_history'),
      require('../../../migrations/20240415_create_system_notices'),
      require('../../../migrations/20240415_optimize_user_queries'),
      require('../../../migrations/20240415_create_user_info_view'),
      require('../../../migrations/20240415_add_user_invitation_fields'),
      require('../../../migrations/20240415_fix_user_invitation_fields')
    ];

    for (const migration of migrations) {
      const migrationName = migration.up.toString().split('\n')[0];
      console.log(`执行迁移: ${migrationName}`);
      try {
        await migration.up(sequelize.getQueryInterface(), Sequelize);
        console.log('迁移成功！\n');
      } catch (err) {
        if (err.name === 'SequelizeUniqueConstraintError') {
          console.log('表已存在，跳过创建\n');
          continue;
        }
        throw err;
      }
    }

    console.log('所有迁移执行完成！');

  } catch (error) {
    console.error('迁移执行失败：', error);
  } finally {
    await sequelize.close();
  }
}

runMigrations(); 