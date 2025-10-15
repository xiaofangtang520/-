import { http } from '@/features/login/api/axios-config';

/**
 * 系统公告管理API
 */
const adminNoticesApi = {
  /**
   * 获取系统公告列表
   * @param params 查询参数
   */
  getNotices(params: { page: number; pageSize: number }) {
    return http.get('/admin/notices', { params });
  },

  /**
   * 创建系统公告
   * @param noticeData 公告数据
   */
  createNotice(noticeData: {
    title: string;
    content: string;
    type: string;
    publish_time?: string;
    end_time?: string;
  }) {
    return http.post('/admin/notices', noticeData);
  },

  /**
   * 更新系统公告
   * @param noticeId 公告ID
   * @param noticeData 公告数据
   */
  updateNotice(noticeId: number, noticeData: {
    title?: string;
    content?: string;
    type?: string;
    publish_time?: string;
    end_time?: string;
  }) {
    return http.put(`/admin/notices/${noticeId}`, noticeData);
  },

  /**
   * 删除系统公告
   * @param noticeId 公告ID
   */
  deleteNotice(noticeId: number) {
    return http.delete(`/admin/notices/${noticeId}`);
  },

  /**
   * 获取单个公告详情
   * @param noticeId 公告ID
   */
  getNoticeById(noticeId: number) {
    return http.get(`/admin/notices/${noticeId}`);
  }
};

export default adminNoticesApi; 