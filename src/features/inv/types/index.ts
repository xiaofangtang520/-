/**
 * 邀请记录类型
 */
export interface InvitationRecord {
  id: number;
  code: string;
  email: string;
  username: string;
  status: 'pending' | 'registered' | 'expired';
  createTime: string;
  registerTime: string | null;
}

/**
 * 邀请码详情
 */
export interface InvitationCode {
  invitation_code: string;
  invitation_count: number;
  created_at: string;
}

/**
 * 邀请统计数据
 */
export interface InvitationStats {
  total: number;
  used: number;
  unused: number;
  invitationCode: string;
}

/**
 * 邀请记录状态
 */
export interface InvitationState {
  records: InvitationRecord[];
  invitationCode: string;
  loading: boolean;
  error: string | null;
  total: number;
  page: number;
  pageSize: number;
} 