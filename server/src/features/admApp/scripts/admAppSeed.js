/**
 * 应用管理系统初始种子数据
 * 提供系统初始化时的示例应用数据
 */
const { v4: uuidv4 } = require('uuid');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // 添加示例应用数据
    await queryInterface.bulkInsert('app_list', [
      {
        app_id: uuidv4(),
        app_name: '用户管理',
        app_icon: '/assets/images/app-icons/user-management.png',
        app_desc: '管理系统用户信息、权限和设置',
        app_url: '/user',
        app_category: '系统管理',
        auth_level: 1,
        is_recommend: true,
        add_count: 0,
        is_active: true,
        create_time: new Date(),
        update_time: new Date()
      },
      {
        app_id: uuidv4(),
        app_name: '库存管理',
        app_icon: '/assets/images/app-icons/inventory.png',
        app_desc: '管理库存信息、入库出库记录',
        app_url: '/inv',
        app_category: '业务管理',
        auth_level: 1,
        is_recommend: true,
        add_count: 0,
        is_active: true,
        create_time: new Date(),
        update_time: new Date()
      },
      {
        app_id: uuidv4(),
        app_name: '合作伙伴管理',
        app_icon: '/assets/images/app-icons/partner.png',
        app_desc: '管理合作伙伴信息和状态',
        app_url: '/ptnMgt',
        app_category: '业务管理',
        auth_level: 2,
        is_recommend: false,
        add_count: 0,
        is_active: true,
        create_time: new Date(),
        update_time: new Date()
      },
      {
        app_id: uuidv4(),
        app_name: '系统设置',
        app_icon: '/assets/images/app-icons/settings.png',
        app_desc: '系统基础设置和配置管理',
        app_url: '/settings',
        app_category: '系统管理',
        auth_level: 3,
        is_recommend: false,
        add_count: 0,
        is_active: true,
        create_time: new Date(),
        update_time: new Date()
      },
      {
        app_id: uuidv4(),
        app_name: '通知中心',
        app_icon: '/assets/images/app-icons/notification.png',
        app_desc: '查看和管理系统通知消息',
        app_url: '/notc',
        app_category: '通用工具',
        auth_level: 0,
        is_recommend: true,
        add_count: 0,
        is_active: true,
        create_time: new Date(),
        update_time: new Date()
      }
    ]);

    // 添加默认应用分组
    return queryInterface.bulkInsert('app_group', [
      {
        group_id: uuidv4(),
        user_id: 'admin',  // 默认管理员用户
        group_name: '常用工具',
        group_icon: '/assets/images/group-icons/tools.png',
        sort_order: 1,
        create_time: new Date(),
        update_time: new Date()
      },
      {
        group_id: uuidv4(),
        user_id: 'admin',  // 默认管理员用户
        group_name: '系统管理',
        group_icon: '/assets/images/group-icons/admin.png',
        sort_order: 2,
        create_time: new Date(),
        update_time: new Date()
      }
    ]);
  },

  down: async (queryInterface, Sequelize) => {
    // 删除添加的示例数据
    await queryInterface.bulkDelete('app_group', null, {});
    return queryInterface.bulkDelete('app_list', null, {});
  }
}; 