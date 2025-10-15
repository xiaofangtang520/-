/**
 * 设备检测器工具 - 功能总结:
 * 
 * 1. 主要功能:
 *    - 从用户代理(User-Agent)字符串中检测客户端设备类型
 * 
 * 2. 核心方法:
 *    - detectDevice: 分析User-Agent并返回设备类型
 * 
 * 3. 支持的设备类型:
 *    - desktop: 桌面设备
 *    - mobile: 移动设备
 *    - tablet: 平板设备
 *    - bot: 搜索引擎爬虫或机器人
 *    - unknown: 无法识别的设备
 * 
 * 4. 实现特点:
 *    - 轻量级实现，无外部依赖
 *    - 简单字符串匹配判断设备类型
 *    - 按顺序逐级检查设备类型
 */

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