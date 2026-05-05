'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import type { Recruitment, RecruitmentApplication, Club } from '@/lib/types';

type RecruitmentDetailData = {
  recruitment: Recruitment;
  applications: RecruitmentApplication[];
  club: Club;
};

export default function RecruitmentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const recruitmentId = params.id as string;

  const [data, setData] = useState<RecruitmentDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [activeTab, setActiveTab] = useState<'info' | 'applications'>('info');

  const [formData, setFormData] = useState({
    userId: '',
    userName: '',
    studentId: '',
    phone: '',
    introduction: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchRecruitmentDetail();
  }, [recruitmentId]);

  const fetchRecruitmentDetail = async () => {
    try {
      const response = await fetch(`/api/recruitments/${recruitmentId}`);
      if (response.ok) {
        const data = await response.json();
        setData(data);
      }
    } catch (error) {
      console.error('获取招新详情失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    if (!formData.userName.trim()) {
      setError('请输入姓名');
      setSubmitting(false);
      return;
    }

    if (!formData.userId.trim()) {
      setError('请输入用户ID（学号）');
      setSubmitting(false);
      return;
    }

    try {
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          recruitmentId,
          clubId: data?.club.id,
          ...formData
        }),
      });

      if (response.ok) {
        setSuccess('报名成功！');
        setShowApplicationForm(false);
        setFormData({
          userId: '',
          userName: '',
          studentId: '',
          phone: '',
          introduction: ''
        });
        fetchRecruitmentDetail();
      } else {
        const data = await response.json();
        setError(data.error || '报名失败');
      }
    } catch (error) {
      setError('报名失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewApplication = async (applicationId: string, status: 'approved' | 'rejected') => {
    if (!confirm(status === 'approved' ? '确定要通过该申请吗？' : '确定要拒绝该申请吗？')) return;

    try {
      const response = await fetch(`/api/applications/${applicationId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        fetchRecruitmentDetail();
      } else {
        const data = await response.json();
        alert(data.error || '操作失败');
      }
    } catch (error) {
      console.error('审核申请失败:', error);
      alert('操作失败');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">加载中...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl text-gray-600 mb-4">招新公告不存在</p>
          <button
            onClick={() => router.push('/recruitment')}
            className="text-blue-600 hover:underline"
          >
            返回招新公告列表
          </button>
        </div>
      </div>
    );
  }

  const { recruitment, applications, club } = data;
  const isExpired = new Date(recruitment.deadline) < new Date();

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link
            href="/recruitment"
            className="text-blue-600 hover:underline flex items-center"
          >
            <span className="mr-2">←</span> 返回招新公告列表
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{recruitment.title}</h1>
              <p className="text-gray-500">
                所属社团：<Link href={`/clubs/${club.id}`} className="text-blue-600 hover:underline">{club.name}</Link>
              </p>
              <p className="text-gray-500">发布于 {new Date(recruitment.createdAt).toLocaleDateString()}</p>
            </div>
            <span className={`px-3 py-1 inline-flex text-sm font-semibold rounded-full ${
              isExpired
                ? 'bg-red-100 text-red-800'
                : 'bg-green-100 text-green-800'
            }`}>
              {isExpired ? '已截止' : '进行中'}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              <button
                onClick={() => setActiveTab('info')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'info'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                公告详情
              </button>
              <button
                onClick={() => setActiveTab('applications')}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === 'applications'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                申请列表 ({applications.length})
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'info' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">公告内容</h3>
                  <p className="text-gray-600 whitespace-pre-wrap">{recruitment.content}</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">报名要求</h3>
                  <p className="text-gray-600 whitespace-pre-wrap">{recruitment.requirements || '暂无'}</p>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">截止日期</h3>
                  <p className="text-gray-600">{new Date(recruitment.deadline).toLocaleString()}</p>
                </div>

                {!isExpired && (
                  <div>
                    <button
                      onClick={() => setShowApplicationForm(!showApplicationForm)}
                      className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      {showApplicationForm ? '收起报名表单' : '立即报名'}
                    </button>
                  </div>
                )}

                {showApplicationForm && (
                  <form onSubmit={handleSubmitApplication} className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">填写报名信息</h3>
                    
                    {error && (
                      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                        {error}
                      </div>
                    )}
                    
                    {success && (
                      <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">
                        {success}
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                      <div className="mb-4">
                        <label htmlFor="userName" className="block text-sm font-medium text-gray-700 mb-2">
                          姓名 <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          id="userName"
                          name="userName"
                          value={formData.userName}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="请输入姓名"
                        />
                      </div>

                      <div className="mb-4">
                        <label htmlFor="userId" className="block text-sm font-medium text-gray-700 mb-2">
                          用户ID/学号 <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          id="userId"
                          name="userId"
                          value={formData.userId}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="请输入学号"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="mb-4">
                        <label htmlFor="studentId" className="block text-sm font-medium text-gray-700 mb-2">
                          学号
                        </label>
                        <input
                          type="text"
                          id="studentId"
                          name="studentId"
                          value={formData.studentId}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="请输入学号"
                        />
                      </div>

                      <div className="mb-4">
                        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                          联系电话
                        </label>
                        <input
                          type="tel"
                          id="phone"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="请输入联系电话"
                        />
                      </div>
                    </div>

                    <div className="mb-4">
                      <label htmlFor="introduction" className="block text-sm font-medium text-gray-700 mb-2">
                        自我介绍
                      </label>
                      <textarea
                        id="introduction"
                        name="introduction"
                        value={formData.introduction}
                        onChange={handleChange}
                        rows={4}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="请简单介绍一下自己，为什么想加入这个社团"
                      />
                    </div>

                    <div className="flex gap-4">
                      <button
                        type="button"
                        onClick={() => setShowApplicationForm(false)}
                        className="flex-1 bg-gray-100 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-200 transition-colors"
                      >
                        取消
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex-1 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {submitting ? '提交中...' : '提交报名'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {activeTab === 'applications' && (
              <div>
                {applications.length === 0 ? (
                  <p className="text-gray-500">暂无申请</p>
                ) : (
                  <div className="space-y-4">
                    {applications.map((application) => (
                      <div key={application.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="text-lg font-semibold text-gray-900">{application.userName}</h4>
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                application.status === 'approved'
                                  ? 'bg-green-100 text-green-800'
                                  : application.status === 'rejected'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-yellow-100 text-yellow-800'
                              }`}>
                                {application.status === 'approved' ? '已通过' : application.status === 'rejected' ? '已拒绝' : '待审核'}
                              </span>
                            </div>
                            <p className="text-sm text-gray-500">学号：{application.studentId || '未填写'}</p>
                            <p className="text-sm text-gray-500">电话：{application.phone || '未填写'}</p>
                            <p className="text-sm text-gray-500 mt-1">申请时间：{new Date(application.appliedAt).toLocaleString()}</p>
                            {application.introduction && (
                              <div className="mt-2">
                                <p className="text-sm font-medium text-gray-700">自我介绍：</p>
                                <p className="text-sm text-gray-600">{application.introduction}</p>
                              </div>
                            )}
                          </div>
                          {application.status === 'pending' && (
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleReviewApplication(application.id, 'approved')}
                                className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700 transition-colors"
                              >
                                通过
                              </button>
                              <button
                                onClick={() => handleReviewApplication(application.id, 'rejected')}
                                className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-red-700 transition-colors"
                              >
                                拒绝
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
