/**
 * 用户资料表字段更新迁移执行脚本
 * 用于执行添加缺失字段的迁移
 */
const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config();

// 创建Sequelize实例
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'mysql',
    logging: console.log
  }
);

// 迁移文件列表
const migrations = [
  '20250403_update_user_profiles_table.js',
];

async function runMigrations() {
  try {
    // 测试数据库连接
    await sequelize.authenticate();
    console.log('✅ 数据库连接成功');

    // 获取查询接口
    const queryInterface = sequelize.getQueryInterface();

    // 逐个执行迁移
    for (const migrationFile of migrations) {
      try {
        console.log(`\n正在执行迁移: ${migrationFile}`);
        
        // 加载迁移文件
        const migrationPath = path.join(__dirname, '../../../migrations', migrationFile);
        const migration = require(migrationPath);
        
        // 执行up方法
        await migration.up(queryInterface, Sequelize);
        
        console.log(`✅ 迁移 ${migrationFile} 执行成功`);
      } catch (err) {
        if (err.name === 'SequelizeUniqueConstraintError') {
          console.log(`⚠️ 表或索引已存在，跳过`);
          continue;
        }
        
        if (err.original?.code === 'ER_DUP_FIELDNAME') {
          console.log(`⚠️ 字段已存在，跳过`);
          continue;
        }
        
        // 其他错误则抛出
        console.error(`❌ 迁移 ${migrationFile} 执行失败:`);
        console.error(err);
        throw err;
      }
    }

    console.log('\n✅ 所有迁移执行完成');
  } catch (error) {
    console.error('\n❌ 迁移执行过程出错:');
    console.error(error);
  } finally {
    await sequelize.close();
  }
}

runMigrations(); 