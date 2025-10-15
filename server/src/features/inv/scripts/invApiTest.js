/**
 * 邀请功能 - API测试脚本
 * 用于测试邀请相关的API接口
 */
const axios = require('axios');

/**
 * 测试基本数据库查询
 */
async function testDatabaseQuery() {
  const { sequelize } = require('../../../config/database');
  
  try {
    // 查询user_invitation_codes表
    const [rows] = await sequelize.query('SELECT * FROM user_invitation_codes');
    console.log('邀请码数据:', rows);
    
    // 查询users表
    const [users] = await sequelize.query('SELECT id, username FROM users LIMIT 5');
    console.log('用户数据:', users);
    
  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    await sequelize.close();
  }
}

/**
 * 测试邀请相关API
 */
async function testInvitationApi() {
  try {
    // 获取API基本信息
    console.log('开始测试邀请API...');

    // 1. 登录获取token
    console.log('1. 尝试登录...');
    let loginResponse;
    try {
      loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
        username: 'admin',
        password: '123456'
      });
    
    } catch (error) {
      console.error('登录失败:', error.response?.data || error.message);
      return;
    }
    
    if (!loginResponse.data.tokens?.accessToken) {
      console.error('登录成功但未返回accessToken');
      return;
    }
    
    const token = loginResponse.data.tokens.accessToken;

    
    // 2. 测试debug API
    console.log('2. 测试debug API...');
    try {
      const debugResponse = await axios.get('http://localhost:3001/api/user/invitations/debug', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      console.log('Debug API响应:', debugResponse.data);
    } catch (error) {
      console.error('调用Debug API失败:', error.response?.data || error.message);
    }
    
    // 3. 测试invitations API
    console.log('3. 测试invitations API...');
    try {
      const invitationsResponse = await axios.get('http://localhost:3001/api/user/invitations', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      console.log('Invitations API响应:', invitationsResponse.data);
    } catch (error) {
      console.error('调用Invitations API失败:', error.response?.data || error.message);
    }
    
    // 4. 测试stats API
    console.log('4. 测试stats API...');
    try {
      const statsResponse = await axios.get('http://localhost:3001/api/user/invitations/stats', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      console.log('Stats API响应:', statsResponse.data);
    } catch (error) {
      console.error('调用Stats API失败:', error.response?.data || error.message);
    }
    
  } catch (error) {
    console.error('测试失败:', error.message);
  }
}

/**
 * 测试邀请统计API
 */
async function testInvitationStats() {
  try {
    console.log('正在登录...');
    const login = await axios.post('http://localhost:3001/api/auth/login', {
      username: 'admin',
      password: '123456'
    });
    
    const token = login.data.tokens.accessToken;

    
    console.log('正在获取邀请统计数据...');
    const stats = await axios.get('http://localhost:3001/api/user/invitation-code/stats', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    
    console.log('邀请统计数据:', stats.data);
  } catch (error) {
    console.error('出错了:', error.response?.data || error.message);
    if (error.response?.data?.stack) {
      console.error('错误堆栈:', error.response.data.stack);
    }
  }
}

// 导出函数
module.exports = {
  testDatabaseQuery,
  testInvitationApi,
  testInvitationStats
};

// 如果直接运行脚本，则运行所有测试
if (require.main === module) {
  console.log('运行所有邀请API测试...');
  
  // 顺序执行测试
  (async () => {
    await testDatabaseQuery();
    await testInvitationApi();
    await testInvitationStats();
  })();
} 