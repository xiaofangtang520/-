const { sequelize } = require('../config/database');
const { Sequelize } = require('sequelize');
const path = require('path');
const fs = require('fs');

/**
 * 执行数据库迁移
 * @param {boolean} force 是否强制重建表（危险操作）
 * @returns {Promise<void>}
 */
const runMigrations = async (force = false) => {
  try {
    console.log('开始执行数据库迁移...');
    
    if (force) {
      console.warn('警告: 强制模式将删除所有现有数据!');
      const confirm = await new Promise(resolve => {
        process.stdout.write('确定要继续吗? (y/N): ');
        process.stdin.once('data', data => {
          resolve(data.toString().trim().toLowerCase() === 'y');
        });
      });
      
      if (!confirm) {
        console.log('迁移已取消');
        return;
      }
    }
    
    // 按顺序获取所有迁移文件
    const migrationsDir = path.join(__dirname);
    const migrationFiles = fs.readdirSync(migrationsDir)
      .filter(file => {
        return (
          file.indexOf('.') !== 0 &&
          file !== 'index.js' &&
          file !== 'seeders' &&
          file.slice(-3) === '.js'
        );
      })
      .sort();
    
    // 初始化Sequelize查询接口
    const queryInterface = sequelize.getQueryInterface();
    
    // 如果是强制模式，先删除所有表
    if (force) {
      const tables = await sequelize.query(
        "SELECT table_name FROM information_schema.tables WHERE table_schema = ?",
        {
          replacements: [process.env.DB_NAME],
          type: Sequelize.QueryTypes.SELECT
        }
      );
      
      for (const { table_name } of tables) {
        if (table_name !== 'SequelizeMeta') {
          await sequelize.query(`DROP TABLE IF EXISTS \`${table_name}\``);
          console.log(`删除表: ${table_name}`);
        }
      }
    }
    
    // 执行每个迁移
    for (const file of migrationFiles) {
      console.log(`执行迁移: ${file}`);
      const migration = require(path.join(migrationsDir, file));
      await migration.up(queryInterface, Sequelize);
    }
    
    // 执行种子数据
    const seedersDir = path.join(__dirname, 'seeders');
    const seederFiles = fs.readdirSync(seedersDir)
      .filter(file => {
        return (
          file.indexOf('.') !== 0 &&
          file.slice(-3) === '.js'
        );
      })
      .sort();
    
    for (const file of seederFiles) {
      console.log(`执行种子数据: ${file}`);
      const seeder = require(path.join(seedersDir, file));
      await seeder.up(queryInterface, Sequelize);
    }
    
    console.log('数据库迁移完成!');
  } catch (error) {
    console.error('数据库迁移失败:', error);
    throw error;
  }
};

if (require.main === module) {
  // 直接运行此文件时执行迁移
  const force = process.argv.includes('--force');
  runMigrations(force)
    .then(() => process.exit(0))
    .catch(err => {
      console.error(err);
      process.exit(1);
    });
} else {
  // 作为模块导入时导出函数
  module.exports = { runMigrations };
} 