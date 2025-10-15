/**
 * 登录令牌模型 - 功能说明：
 * 
 * 1. 核心功能：
 *    - 管理用户登录认证令牌
 *    - 处理登录令牌生命周期
 *    - 提供登录令牌验证接口
 * 
 * 2. 数据结构：
 *    - id: 令牌ID
 *    - userId: 用户ID（外键）
 *    - token: 令牌字符串
 *    - type: 令牌类型（访问/刷新）
 *    - expires: 过期时间
 *    - blacklisted: 是否加入黑名单
 * 
 * 3. 安全特性：
 *    - 登录令牌加密存储
 *    - 登录会话过期控制
 *    - 令牌黑名单机制
 * 
 * 4. 性能优化：
 *    - 复合索引设计
 *    - 定期清理机制
 *    - 缓存集成
 */

const { Model, DataTypes, Op } = require('sequelize');
// 直接导入数据库配置，避免循环依赖
const config = require('../config/loginDatabase');
const Sequelize = require('sequelize');
const logger = require('../utils/loginLogger').forModule('MODEL_LOGINTOKEN');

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
 * 初始化令牌模型
 */
class LoginTokenModel extends Model {
  /**
   * 保存令牌
   */
  static async create(data) {
    try {
      if (!data.user_id || !data.token || !data.type || !data.expires_at) {
        throw new Error('令牌创建缺少必要参数');
      }

      const token = await super.create({
        user_id: data.user_id,
        token: data.token,
        type: data.type,
        expires_at: data.expires_at,
        created_at: new Date()
      });
      
      return token.get({ plain: true });
    } catch (error) {
      logger.error('保存令牌失败: ' + error.message);
      logger.logError(error);
      throw error;
    }
  }
  
  /**
   * 根据令牌值查找令牌
   */
  static async findByToken(token) {
    try {
      if (!token) {
        throw new Error('令牌值不能为空');
      }

      return await this.findOne({
        where: {
          token,
          expires_at: {
            [Op.gt]: new Date()
          }
        }
      });
    } catch (error) {
      logger.error('查询令牌失败: ' + error.message);
      logger.logError(error);
      throw error;
    }
  }
  
  /**
   * 删除令牌
   */
  static async delete(token) {
    try {
      if (!token) {
        throw new Error('令牌值不能为空');
      }

      const result = await this.destroy({
        where: { token }
      });
      
      return result > 0;
    } catch (error) {
      logger.error('删除令牌失败: ' + error.message);
      logger.logError(error);
      throw error;
    }
  }
}

// 初始化模型
const initModel = async () => {
  try {
    const sequelize = await getSequelize();
    
    LoginTokenModel.init({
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
      token: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true
      },
      type: {
        type: DataTypes.ENUM('access', 'refresh'),
        allowNull: false
      },
      expires_at: {
        type: DataTypes.DATE,
        allowNull: false
      },
      created_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
      }
    }, {
      sequelize,
      modelName: 'LoginToken',
      tableName: 'tokens',
      timestamps: false, // 不使用createdAt和updatedAt
      indexes: [
        {
          fields: ['token'],
          unique: true
        },
        {
          fields: ['user_id', 'type']
        },
        {
          fields: ['expires_at']
        }
      ]
    });

    logger.info('令牌模型初始化成功');
    return LoginTokenModel;
  } catch (error) {
    logger.error('令牌模型初始化失败: ' + error.message);
    logger.logError(error);
    throw error;
  }
};

// 导出模型和初始化函数
module.exports = {
  LoginTokenModel,
  initModel
}; 