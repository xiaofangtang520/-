// 合作伙伴状态存储键
const IS_PARTNER_KEY = 'isPartner';

/**
 * 检查用户是否是合作伙伴
 */
export const isPartner = (): boolean => {
  const partnerState = localStorage.getItem(IS_PARTNER_KEY);
  console.log('【Partner】检查合作伙伴状态:', partnerState);
  return partnerState === 'true';
};

/**
 * 设置用户的合作伙伴状态
 * @param status 是否是合作伙伴
 */
export const setPartnerStatus = (status: boolean): void => {
  if (status) {
    console.log('【Partner】设置用户为合作伙伴');
    localStorage.setItem(IS_PARTNER_KEY, 'true');
  } else {
    console.log('【Partner】清除用户合作伙伴状态');
    localStorage.removeItem(IS_PARTNER_KEY);
  }
  console.log('【Partner】设置后的合作伙伴状态:', localStorage.getItem(IS_PARTNER_KEY));
}; 