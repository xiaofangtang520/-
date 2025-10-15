import { NavigationGuardNext, RouteLocationNormalized } from 'vue-router';
import { checkIsPartner } from '../api/partnerStatusApi';
import { ElMessage } from 'element-plus';

/**
 * 路由守卫：检查用户是否为合作伙伴
 * 如果不是合作伙伴，则重定向到申请页面
 */
export const partnerGuard = async (
  to: RouteLocationNormalized,
  from: RouteLocationNormalized,
  next: NavigationGuardNext
) => {
  try {
    console.log('【路由守卫】检查用户是否为合作伙伴');
    
    // 先尝试从localStorage获取缓存值
    const cachedPartnerStatus = localStorage.getItem('isPartner');
    
    // 如果有缓存且为true，直接允许通过
    if (cachedPartnerStatus === 'true') {
      console.log('【路由守卫】用户是合作伙伴（缓存值），允许访问');
      next();
      return;
    }
    
    // 没有缓存或缓存为false，调用API再次确认
    const isPartner = await checkIsPartner();
    
    if (isPartner) {
      console.log('【路由守卫】用户是合作伙伴，允许访问');
      next();
    } else {
      console.log('【路由守卫】用户不是合作伙伴，拒绝访问');
      ElMessage.warning('该功能仅对合作伙伴开放');
      next({ path: '/partner/apply' }); // 重定向到申请页面
    }
  } catch (error) {
    console.error('【路由守卫】检查合作伙伴权限失败', error);
    ElMessage.error('权限验证失败，请稍后再试');
    next({ path: '/dashboard' }); // 出错时返回首页
  }
}; 