/**
 * 应用管理模块种子数据
 */

const { AppList, AppGroup } = require('./models');
const { v4: uuidv4 } = require('uuid');

// 清空原有数据并添加种子数据
async function seedData() {
  try {
    console.log('开始填充应用管理模块示例数据...');

    // 检查是否已有数据
    const appCount = await AppList.count();
    if (appCount > 0) {
      console.log('应用表已有数据，跳过种子数据填充');
      return true;
    }

    // 添加示例应用数据
    const apps = [
      {
        app_id: `app_${uuidv4().substring(0, 8)}`,
        app_name: '系统仪表盘',
        app_icon: '/admApp/assets/icons/dashboard.svg',
        app_desc: '系统主仪表盘，展示关键数据和快捷入口',
        app_url: '/dashboard',
        app_category: '系统',
        auth_level: 1,
        is_recommend: true,
        is_active: true,
        add_count: 342
      },
      {
        app_id: `app_${uuidv4().substring(0, 8)}`,
        app_name: '用户管理',
        app_icon: '/admApp/assets/icons/users.svg',
        app_desc: '管理系统用户，包括添加、编辑和权限设置',
        app_url: '/admin/user',
        app_category: '系统管理',
        auth_level: 3,
        is_recommend: false,
        is_active: true,
        add_count: 156
      },
      {
        app_id: `app_${uuidv4().substring(0, 8)}`,
        app_name: '消息通知',
        app_icon: '/admApp/assets/icons/notification.svg',
        app_desc: '系统消息和通知管理中心',
        app_url: '/notification',
        app_category: '工具',
        auth_level: 1,
        is_recommend: true,
        is_active: true,
        add_count: 289
      },
      {
        app_id: `app_${uuidv4().substring(0, 8)}`,
        app_name: '系统设置',
        app_icon: '/admApp/assets/icons/settings.svg',
        app_desc: '系统全局设置和配置',
        app_url: '/settings',
        app_category: '系统管理',
        auth_level: 3,
        is_recommend: false,
        is_active: true,
        add_count: 127
      },
      {
        app_id: `app_${uuidv4().substring(0, 8)}`,
        app_name: '报表中心',
        app_icon: '/admApp/assets/icons/reports.svg',
        app_desc: '数据报表和分析工具',
        app_url: '/reports',
        app_category: '数据',
        auth_level: 2,
        is_recommend: true,
        is_active: true,
        add_count: 213
      }
    ];
    
    await AppList.bulkCreate(apps);
    console.log(`已添加 ${apps.length} 条应用数据`);

    console.log('应用管理模块示例数据填充完成');
    return true;
  } catch (error) {
    console.error('填充示例数据失败:', error);
    return false;
  }
}

module.exports = seedData; 