/**
 * 登录记录模型 - 功能说明：
 * 
 * 1. 核心功能：
 *    - 记录用户登录行为
 *    - 提供登录历史查询接口
 *    - 支持登录活动分析
 * 
 * 2. 数据结构：
 *    - id: 记录ID
 *    - userId: 用户ID
 *    - loginTime: 登录时间
 *    - ipAddress: IP地址
 *    - userAgent: 用户代理
 *    - device: 设备类型
 * 
 * 3. 分析功能：
 *    - 用户登录频率统计
 *    - 设备使用情况分析
 *    - 异常登录行为检测
 * 
 * 4. 安全特性：
 *    - IP地址记录
 *    - 可疑登录检测
 *    - 登录地理位置追踪
 */

const { Model, DataTypes } = require('sequelize');
// 直接导入数据库配置，避免循环依赖
const config = require('../config/loginDatabase');
const Sequelize = require('sequelize');
const logger = require('../utils/loginLogger').forModule('MODEL_LOGINRECORD');

// 创建数据库连接
let sequelizeInstance = null;
const getSequelize = async () => {
  if (!sequelizeInstance) {
    sequelizeInstance = new Sequelize(
      config.database,
      config.username,
      config.password,
      {
        host: config.host,
        port: config.port,
        dialect: config.dialect,
        pool: config.pool,
        logging: config.logging ? console.log : false
      }
    );
  }
  return sequelizeInstance;
};

/**
 * 初始化登录记录模型
 */
class LoginRecord extends Model {
  /**
   * 获取用户最近的登录记录
   */
  static async getRecentByUserId(userId, limit = 10) {
    try {
      if (!userId) {
        throw new Error('用户ID不能为空');
      }
      
      return await this.findAll({
        where: { user_id: userId },
        order: [['login_time', 'DESC']],
        limit: limit
      });
    } catch (error) {
      logger.error('获取登录记录失败: ' + error.message);
      logger.logError(error);
      throw error;
    }
  }
}

// 初始化模型
const initModel = async () => {
  try {
    const sequelize = await getSequelize();
    
    LoginRecord.init({
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      user_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      login_time: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
      },
      ip_address: {
        type: DataTypes.STRING(45),
        allowNull: true
      },
      user_agent: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      device: {
        type: DataTypes.STRING(50),
        allowNull: true
      },
      success: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
      },
      location: {
        type: DataTypes.STRING(100),
        allowNull: true
      }
    }, {
      sequelize,
      modelName: 'LoginRecord',
      tableName: 'login_records',
      timestamps: false,
      indexes: [
        {
          fields: ['user_id']
        },
        {
          fields: ['login_time']
        },
        {
          fields: ['ip_address']
        }
      ]
    });

    logger.info('登录记录模型初始化成功');
    return LoginRecord;
  } catch (error) {
    logger.error('登录记录模型初始化失败: ' + error.message);
    logger.logError(error);
    throw error;
  }
};

// 导出模型和初始化函数
module.exports = {
  LoginRecord,
  initModel
}; 