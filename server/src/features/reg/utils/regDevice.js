/**
 * 设备检测器工具
 * 用于从用户代理字符串中检测设备类型
 */

/**
 * 从用户代理字符串中检测设备类型
 * @param {string} userAgent - 用户代理字符串
 * @returns {string} 设备类型 (desktop, mobile, tablet, bot 或 unknown)
 */
function detectDevice(userAgent = '') {
  if (!userAgent) return 'unknown';
  
  const ua = userAgent.toLowerCase();
  
  // 检测机器人
  if (ua.includes('bot') || 
      ua.includes('spider') || 
      ua.includes('crawler')) {
    return 'bot';
  }
  
  // 检测移动设备
  if (ua.includes('mobile') || 
      ua.includes('android') || 
      ua.includes('iphone')) {
    return 'mobile';
  }
  
  // 检测平板设备
  if (ua.includes('ipad') || 
      ua.includes('tablet')) {
    return 'tablet';
  }
  
  // 默认为桌面设备
  return 'desktop';
}

module.exports = {
  detectDevice
}; 