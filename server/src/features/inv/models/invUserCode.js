/**
 * 用户邀请码模型
 */

const { DataTypes } = require('sequelize');
const db = require('../utils/invCoreDb');

/**
 * 用户邀请码模型类
 */
class InvUserCode {
  /**
   * 创建用户邀请码
   * 
   * @param {Object} data - 用户邀请码数据
   * @returns {Promise<Object>} 创建的用户邀请码对象
   */
  static async create(data) {
    try {
      const id = await db.insertAndGetId('user_invitation_codes', data);
      return { id, ...data };
    } catch (error) {
      console.error('创建用户邀请码失败:', error);
      throw error;
    }
  }
  
  /**
   * 查找用户的邀请码
   * 
   * @param {number} userId - 用户ID
   * @returns {Promise<Object|null>} 用户邀请码对象或null
   */
  static async findByUserId(userId) {
    try {
      const [rows] = await db.query(
        'SELECT * FROM user_invitation_codes WHERE user_id = ?',
        [userId]
      );
      return rows.length > 0 ? rows[0] : null;
    } catch (error) {
      console.error('查询用户邀请码失败:', error);
      throw error;
    }
  }
  
  /**
   * 获取Sequelize模型定义
   * 
   * @param {Object} sequelize - Sequelize实例
   * @returns {Object} Sequelize模型
   */
  static getSequelizeModel(sequelize) {
    const SequelizeModel = sequelize.define('InvUserCode', {
      user_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        }
      },
      invitation_code: {
        type: DataTypes.STRING(8),
        unique: true,
        allowNull: false
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
      },
      invitation_count: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
      }
    }, {
      tableName: 'user_invitation_codes',
      timestamps: false,
      underscored: true
    });

    /**
     * 设置模型关联
     * @param {Object} models 所有模型对象
     */
    SequelizeModel.associate = function(models) {
      // 邀请码与用户的关系
      SequelizeModel.belongsTo(models.User, { 
        foreignKey: 'user_id',
        as: 'user'
      });
    };
    
    return SequelizeModel;
  }
}

module.exports = InvUserCode; 