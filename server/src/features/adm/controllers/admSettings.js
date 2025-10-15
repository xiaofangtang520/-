const { AppError, catchAsync } = require('../utils/admError');
const { sequelize } = require('../models');

/**
 * 系统配置表名
 */
const SETTINGS_TABLE = 'system_settings';

/**
 * 获取系统设置
 * @route GET /api/admin/settings
 */
const getSystemSettings = catchAsync(async (req, res, next) => {
  try {
    // 检查系统设置表是否存在
    const [tables] = await sequelize.query(
      `SHOW TABLES LIKE '${SETTINGS_TABLE}'`
    );

    // 如果表不存在，创建表
    if (tables.length === 0) {
      await sequelize.query(`
        CREATE TABLE ${SETTINGS_TABLE} (
          id INT AUTO_INCREMENT PRIMARY KEY,
          setting_key VARCHAR(100) NOT NULL UNIQUE,
          setting_value TEXT,
          setting_type VARCHAR(20) DEFAULT 'string',
          description TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )
      `);
      
      // 插入默认配置
      await sequelize.query(`
        INSERT INTO ${SETTINGS_TABLE} (setting_key, setting_value, setting_type, description)
        VALUES 
          ('site_name', '邀请码系统', 'string', '网站名称'),
          ('site_description', '用户邀请与合作伙伴管理系统', 'string', '网站描述'),
          ('enable_registration', 'true', 'boolean', '是否开放注册'),
          ('require_invitation', 'true', 'boolean', '注册是否需要邀请码'),
          ('auto_approve_partners', 'false', 'boolean', '自动批准合作伙伴申请'),
          ('max_invitation_per_user', '5', 'number', '每个用户最大邀请数量'),
          ('enable_partner_application', 'true', 'boolean', '是否开放合作伙伴申请')
      `);
    }

    // 获取所有设置
    const [settings] = await sequelize.query(`
      SELECT * FROM ${SETTINGS_TABLE}
      ORDER BY setting_key ASC
    `);

    // 将结果转换为对象格式
    const formattedSettings = {};
    settings.forEach(setting => {
      let value = setting.setting_value;
      
      // 根据类型转换值
      if (setting.setting_type === 'boolean') {
        value = value === 'true';
      } else if (setting.setting_type === 'number') {
        value = Number(value);
      } else if (setting.setting_type === 'json') {
        try {
          value = JSON.parse(value);
        } catch (e) {
          value = null;
        }
      }
      
      formattedSettings[setting.setting_key] = {
        value,
        type: setting.setting_type,
        description: setting.description
      };
    });

    return res.status(200).json({
      success: true,
      settings: formattedSettings
    });
  } catch (error) {
    return next(new AppError(`获取系统设置失败: ${error.message}`, 500));
  }
});

/**
 * 更新系统设置
 * @route PUT /api/admin/settings
 */
const updateSystemSettings = catchAsync(async (req, res, next) => {
  // 获取要更新的设置
  const { settings } = req.body;
  
  if (!settings || typeof settings !== 'object') {
    return next(new AppError('请提供有效的设置数据', 400));
  }
  
  try {
    // 开始事务
    const transaction = await sequelize.transaction();
    
    try {
      // 更新每个设置
      for (const [key, value] of Object.entries(settings)) {
        // 处理不同类型的值
        let stringValue;
        if (typeof value === 'boolean') {
          stringValue = value ? 'true' : 'false';
        } else if (typeof value === 'object') {
          stringValue = JSON.stringify(value);
        } else {
          stringValue = String(value);
        }
        
        // 检查设置是否存在
        const [existingSetting] = await sequelize.query(
          `SELECT * FROM ${SETTINGS_TABLE} WHERE setting_key = ?`,
          {
            replacements: [key],
            transaction
          }
        );
        
        if (existingSetting.length > 0) {
          // 更新现有设置
          await sequelize.query(
            `UPDATE ${SETTINGS_TABLE} SET setting_value = ? WHERE setting_key = ?`,
            {
              replacements: [stringValue, key],
              transaction
            }
          );
        } else {
          // 添加新设置
          await sequelize.query(
            `INSERT INTO ${SETTINGS_TABLE} (setting_key, setting_value) VALUES (?, ?)`,
            {
              replacements: [key, stringValue],
              transaction
            }
          );
        }
      }
      
      // 提交事务
      await transaction.commit();
      
      return res.status(200).json({
        success: true,
        message: '系统设置已更新'
      });
    } catch (error) {
      // 回滚事务
      await transaction.rollback();
      throw error;
    }
  } catch (error) {
    return next(new AppError(`更新系统设置失败: ${error.message}`, 500));
  }
});

module.exports = {
  getSystemSettings,
  updateSystemSettings
}; 