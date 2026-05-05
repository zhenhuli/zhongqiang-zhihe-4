'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import type { Club, Member, Activity, Recruitment } from '@/lib/types';

type ClubDetailData = {
  club: Club;
  members: Member[];
  activities: Activity[];
  recruitments: Recruitment[];
};

export default function ClubDetailPage() {
  const params = useParams();
  const router = useRouter();
  const clubId = params.id as string;
  
  const [data, setData] = useState<ClubDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'info' | 'members' | 'activities' | 'recruitments'>('info');

  useEffect(() => {
    fetchClubDetail();
  }, [clubId]);

  const fetchClubDetail = async () => {
    try {
      const response = await fetch(`/api/clubs/${clubId}`);
      if (response.ok) {
        const data = await response.json();
        setData(data);
      }
    } catch (error) {
      console.error('获取社团详情失败:', error);
    } finally {
      setLoading(false);
    }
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
          <p className="text-xl text-gray-600 mb-4">社团不存在</p>
          <button
            onClick={() => router.push('/clubs')}
            className="text-blue-600 hover:underline"
          >
            返回社团列表
          </button>
        </div>
      </div>
    );
  }

  const { club, members, activities, recruitments } = data;

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <Link
            href="/clubs"
            className="text-blue-600 hover:underline flex items-center"
          >
            <span className="mr-2">←</span> 返回社团列表
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{club.name}</h1>
              <p className="text-gray-500">创建于 {new Date(club.createdAt).toLocaleDateString()}</p>
            </div>
            <div className="flex gap-2">
              <Link
                href={`/activities/create?clubId=${club.id}`}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                发起活动
              </Link>
              <Link
                href={`/recruitment/create?clubId=${club.id}`}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                发布招新
              </Link>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { key: 'info', label: '社团信息' },
                { key: 'members', label: '成员列表' },
                { key: 'activities', label: '活动列表' },
                { key: 'recruitments', label: '招新公告' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key as any)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.key
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'info' && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">社团简介</h3>
                  <p className="text-gray-600 whitespace-pre-wrap">{club.description}</p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">招新要求</h3>
                  <p className="text-gray-600 whitespace-pre-wrap">{club.recruitmentRequirements || '暂无'}</p>
                </div>
              </div>
            )}

            {activeTab === 'members' && (
              <div>
                {members.length === 0 ? (
                  <p className="text-gray-500">暂无成员</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            成员姓名
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            角色
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            加入时间
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            操作
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {members.map((member) => (
                          <tr key={member.id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">{member.userName}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                member.role === 'admin'
                                  ? 'bg-purple-100 text-purple-800'
                                  : 'bg-green-100 text-green-800'
                              }`}>
                                {member.role === 'admin' ? '管理员' : '成员'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(member.joinedAt).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                              <Link
                                href={`/members?clubId=${club.id}`}
                                className="text-blue-600 hover:text-blue-900"
                              >
                                管理
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <div className="mt-4">
                  <Link
                    href={`/members?clubId=${club.id}`}
                    className="text-blue-600 hover:underline"
                  >
                    查看完整成员管理 →
                  </Link>
                </div>
              </div>
            )}

            {activeTab === 'activities' && (
              <div>
                {activities.length === 0 ? (
                  <p className="text-gray-500">暂无活动</p>
                ) : (
                  <div className="space-y-4">
                    {activities.map((activity) => (
                      <div key={activity.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="text-lg font-semibold text-gray-900">{activity.title}</h4>
                            <p className="text-sm text-gray-500 mt-1">
                              📅 {new Date(activity.startTime).toLocaleString()} - {new Date(activity.endTime).toLocaleString()}
                            </p>
                            <p className="text-sm text-gray-500">
                              📍 {activity.location}
                            </p>
                          </div>
                          <Link
                            href={`/activities/${activity.id}`}
                            className="text-blue-600 hover:underline text-sm"
                          >
                            查看详情 →
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'recruitments' && (
              <div>
                {recruitments.length === 0 ? (
                  <p className="text-gray-500">暂无招新公告</p>
                ) : (
                  <div className="space-y-4">
                    {recruitments.map((recruitment) => (
                      <div key={recruitment.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="text-lg font-semibold text-gray-900">{recruitment.title}</h4>
                            <p className="text-sm text-gray-500 mt-1">
                              发布于 {new Date(recruitment.createdAt).toLocaleDateString()}
                            </p>
                            <p className="text-sm text-gray-500">
                              截止日期：{new Date(recruitment.deadline).toLocaleDateString()}
                            </p>
                          </div>
                          <Link
                            href={`/recruitment/${recruitment.id}`}
                            className="text-blue-600 hover:underline text-sm"
                          >
                            查看详情 →
                          </Link>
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
