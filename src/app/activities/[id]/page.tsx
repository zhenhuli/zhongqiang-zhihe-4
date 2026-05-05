'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import type { Activity, ActivityRegistration, Club } from '@/lib/types';

type ActivityDetailData = {
  activity: Activity;
  registrations: ActivityRegistration[];
  club: Club;
  availableSpots: number;
};

export default function ActivityDetailPage() {
  const params = useParams();
  const router = useRouter();
  const activityId = params.id as string;

  const [data, setData] = useState<ActivityDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);

  const [formData, setFormData] = useState({
    userId: '',
    userName: '',
    phone: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchActivityDetail();
  }, [activityId]);

  const fetchActivityDetail = async () => {
    try {
      const response = await fetch(`/api/activities/${activityId}`);
      if (response.ok) {
        const data = await response.json();
        setData(data);
      }
    } catch (error) {
      console.error('获取活动详情失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitRegistration = async (e: React.FormEvent) => {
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
      const response = await fetch('/api/registrations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          activityId,
          ...formData
        }),
      });

      if (response.ok) {
        setSuccess('报名成功！');
        setShowRegistrationForm(false);
        setFormData({
          userId: '',
          userName: '',
          phone: ''
        });
        fetchActivityDetail();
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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
          <p className="text-xl text-gray-600 mb-4">活动不存在</p>
          <button
            onClick={() => router.push('/activities')}
            className="text-blue-600 hover:underline"
          >
            返回活动列表
          </button>
        </div>
      </div>
    );
  }

  const { activity, registrations, club, availableSpots } = data;
  const isActivityPast = new Date(activity.startTime) < new Date();

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link
            href="/activities"
            className="text-blue-600 hover:underline flex items-center"
          >
            <span className="mr-2">←</span> 返回活动列表
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{activity.title}</h1>
              <p className="text-gray-500">
                所属社团：<Link href={`/clubs/${club.id}`} className="text-blue-600 hover:underline">{club.name}</Link>
              </p>
              <p className="text-gray-500">发布于 {new Date(activity.createdAt).toLocaleDateString()}</p>
            </div>
            <span className={`px-3 py-1 inline-flex text-sm font-semibold rounded-full ${
              isActivityPast
                ? 'bg-gray-100 text-gray-800'
                : availableSpots > 0
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}>
              {isActivityPast ? '已结束' : availableSpots > 0 ? `剩余 ${availableSpots} 名额` : '已满'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">活动详情</h2>
              
              <div className="space-y-4">
                <div className="flex items-start">
                  <span className="text-gray-500 w-24">📅 时间：</span>
                  <div className="flex-1">
                    <p className="text-gray-900">
                      {new Date(activity.startTime).toLocaleString()}
                    </p>
                    <p className="text-gray-500 text-sm">
                      至 {new Date(activity.endTime).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-start">
                  <span className="text-gray-500 w-24">📍 地点：</span>
                  <p className="flex-1 text-gray-900">{activity.location}</p>
                </div>

                <div className="flex items-start">
                  <span className="text-gray-500 w-24">👥 人数：</span>
                  <p className="flex-1 text-gray-900">
                    {registrations.length} / {activity.maxParticipants} 人
                    {!isActivityPast && availableSpots > 0 && (
                      <span className="text-green-600 ml-2">（还剩 {availableSpots} 个名额）</span>
                    )}
                  </p>
                </div>

                {activity.description && (
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">活动描述</h3>
                    <p className="text-gray-600 whitespace-pre-wrap">{activity.description}</p>
                  </div>
                )}
              </div>

              {!isActivityPast && availableSpots > 0 && (
                <div className="mt-6">
                  <button
                    onClick={() => setShowRegistrationForm(!showRegistrationForm)}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    {showRegistrationForm ? '收起报名表单' : '立即报名'}
                  </button>
                </div>
              )}

              {showRegistrationForm && (
                <form onSubmit={handleSubmitRegistration} className="mt-6 bg-gray-50 rounded-lg p-6">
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

                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={() => setShowRegistrationForm(false)}
                      className="flex-1 bg-gray-100 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      取消
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {submitting ? '提交中...' : '确认报名'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                已报名 ({registrations.length}/{activity.maxParticipants})
              </h2>
              
              {registrations.length === 0 ? (
                <p className="text-gray-500">暂无报名</p>
              ) : (
                <div className="space-y-3">
                  {registrations.map((registration, index) => (
                    <div
                      key={registration.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium mr-3">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{registration.userName}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(registration.registeredAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      {registration.phone && (
                        <span className="text-sm text-gray-500">{registration.phone}</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
