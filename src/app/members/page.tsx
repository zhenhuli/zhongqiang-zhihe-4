'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { Member, Club, RecruitmentApplication } from '@/lib/types';

export default function MembersPage() {
  const searchParams = useSearchParams();
  const clubIdFromUrl = searchParams.get('clubId');

  const [clubs, setClubs] = useState<Club[]>([]);
  const [selectedClubId, setSelectedClubId] = useState<string>(clubIdFromUrl || '');
  const [members, setMembers] = useState<Member[]>([]);
  const [applications, setApplications] = useState<RecruitmentApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'members' | 'applications'>('members');

  useEffect(() => {
    fetchClubs();
  }, []);

  useEffect(() => {
    if (selectedClubId) {
      fetchMembers();
      fetchApplications();
    }
  }, [selectedClubId]);

  const fetchClubs = async () => {
    try {
      const response = await fetch('/api/clubs');
      if (response.ok) {
        const data = await response.json();
        setClubs(data);
        if (data.length > 0 && !selectedClubId) {
          setSelectedClubId(data[0].id);
        }
      }
    } catch (error) {
      console.error('获取社团列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMembers = async () => {
    try {
      const response = await fetch(`/api/members?clubId=${selectedClubId}`);
      if (response.ok) {
        const data = await response.json();
        setMembers(data);
      }
    } catch (error) {
      console.error('获取成员列表失败:', error);
    }
  };

  const fetchApplications = async () => {
    try {
      const response = await fetch(`/api/applications?clubId=${selectedClubId}`);
      if (response.ok) {
        const data = await response.json();
        setApplications(data);
      }
    } catch (error) {
      console.error('获取申请列表失败:', error);
    }
  };

  const handleUpdateRole = async (memberId: string, role: 'admin' | 'member') => {
    try {
      const response = await fetch(`/api/members/${memberId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role }),
      });

      if (response.ok) {
        fetchMembers();
      } else {
        const data = await response.json();
        alert(data.error || '操作失败');
      }
    } catch (error) {
      console.error('更新角色失败:', error);
      alert('操作失败');
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!confirm('确定要移除该成员吗？')) return;

    try {
      const response = await fetch(`/api/members/${memberId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchMembers();
      } else {
        const data = await response.json();
        alert(data.error || '操作失败');
      }
    } catch (error) {
      console.error('移除成员失败:', error);
      alert('操作失败');
    }
  };

  const handleReviewApplication = async (applicationId: string, status: 'approved' | 'rejected') => {
    const message = status === 'approved' ? '确定要通过该申请吗？成员将自动加入社团。' : '确定要拒绝该申请吗？';
    if (!confirm(message)) return;

    try {
      const response = await fetch(`/api/applications/${applicationId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        fetchApplications();
        if (status === 'approved') {
          fetchMembers();
        }
      } else {
        const data = await response.json();
        alert(data.error || '操作失败');
      }
    } catch (error) {
      console.error('审核申请失败:', error);
      alert('操作失败');
    }
  };

  const pendingApplications = applications.filter(a => a.status === 'pending');
  const approvedApplications = applications.filter(a => a.status === 'approved');
  const rejectedApplications = applications.filter(a => a.status === 'rejected');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">加载中...</div>
      </div>
    );
  }

  const selectedClub = clubs.find(c => c.id === selectedClubId);

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">成员管理</h1>
          <Link
            href="/clubs"
            className="text-blue-600 hover:underline"
          >
            前往社团列表 →
          </Link>
        </div>

        {clubs.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-md">
            <p className="text-gray-500 text-lg">暂无社团</p>
            <Link
              href="/clubs/create"
              className="inline-block mt-4 text-blue-600 hover:underline"
            >
              创建第一个社团 →
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <label htmlFor="clubSelect" className="block text-sm font-medium text-gray-700 mb-2">
                选择社团
              </label>
              <select
                id="clubSelect"
                value={selectedClubId}
                onChange={(e) => setSelectedClubId(e.target.value)}
                className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {clubs.map((club) => (
                  <option key={club.id} value={club.id}>{club.name}</option>
                ))}
              </select>
            </div>

            {selectedClub && (
              <div className="bg-white rounded-lg shadow-md p-4 mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">{selectedClub.name}</h2>
                <p className="text-gray-600 text-sm">{selectedClub.description}</p>
              </div>
            )}

            <div className="bg-white rounded-lg shadow-md mb-6">
              <div className="border-b border-gray-200">
                <nav className="flex space-x-8 px-6">
                  <button
                    onClick={() => setActiveTab('members')}
                    className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === 'members'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    成员列表 ({members.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('applications')}
                    className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === 'applications'
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    招新申请 ({applications.length})
                    {pendingApplications.length > 0 && (
                      <span className="ml-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                        {pendingApplications.length} 待审核
                      </span>
                    )}
                  </button>
                </nav>
              </div>

              <div className="p-6">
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
                                用户ID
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
                              <tr key={member.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm font-medium text-gray-900">{member.userName}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {member.userId}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <select
                                    value={member.role}
                                    onChange={(e) => handleUpdateRole(member.id, e.target.value as 'admin' | 'member')}
                                    className="text-sm border border-gray-300 rounded px-2 py-1 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  >
                                    <option value="member">成员</option>
                                    <option value="admin">管理员</option>
                                  </select>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {new Date(member.joinedAt).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                  <button
                                    onClick={() => handleRemoveMember(member.id)}
                                    className="text-red-600 hover:text-red-900"
                                  >
                                    移除
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'applications' && (
                  <div className="space-y-8">
                    {pendingApplications.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                          待审核
                          <span className="ml-2 bg-yellow-100 text-yellow-800 text-sm px-2 py-0.5 rounded">
                            {pendingApplications.length}
                          </span>
                        </h3>
                        <div className="space-y-4">
                          {pendingApplications.map((application) => (
                            <div key={application.id} className="border border-yellow-200 rounded-lg p-4 bg-yellow-50">
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <h4 className="text-lg font-semibold text-gray-900">{application.userName}</h4>
                                  </div>
                                  <div className="grid grid-cols-2 gap-4 text-sm">
                                    <p className="text-gray-600"><span className="font-medium">学号：</span>{application.studentId || '未填写'}</p>
                                    <p className="text-gray-600"><span className="font-medium">电话：</span>{application.phone || '未填写'}</p>
                                  </div>
                                  {application.introduction && (
                                    <div className="mt-2">
                                      <p className="text-sm font-medium text-gray-700">自我介绍：</p>
                                      <p className="text-sm text-gray-600">{application.introduction}</p>
                                    </div>
                                  )}
                                  <p className="text-sm text-gray-500 mt-2">
                                    申请时间：{new Date(application.appliedAt).toLocaleString()}
                                  </p>
                                </div>
                                <div className="flex gap-2 ml-4">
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
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {approvedApplications.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                          已通过
                          <span className="ml-2 bg-green-100 text-green-800 text-sm px-2 py-0.5 rounded">
                            {approvedApplications.length}
                          </span>
                        </h3>
                        <div className="space-y-4">
                          {approvedApplications.map((application) => (
                            <div key={application.id} className="border border-green-200 rounded-lg p-4 bg-green-50">
                              <div className="flex items-center gap-2 mb-2">
                                <h4 className="text-lg font-semibold text-gray-900">{application.userName}</h4>
                                <span className="bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded">
                                  已通过
                                </span>
                              </div>
                              <p className="text-sm text-gray-500">
                                审核时间：{application.reviewedAt ? new Date(application.reviewedAt).toLocaleString() : 'N/A'}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {rejectedApplications.length > 0 && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                          已拒绝
                          <span className="ml-2 bg-red-100 text-red-800 text-sm px-2 py-0.5 rounded">
                            {rejectedApplications.length}
                          </span>
                        </h3>
                        <div className="space-y-4">
                          {rejectedApplications.map((application) => (
                            <div key={application.id} className="border border-red-200 rounded-lg p-4 bg-red-50">
                              <div className="flex items-center gap-2 mb-2">
                                <h4 className="text-lg font-semibold text-gray-900">{application.userName}</h4>
                                <span className="bg-red-100 text-red-800 text-xs px-2 py-0.5 rounded">
                                  已拒绝
                                </span>
                              </div>
                              <p className="text-sm text-gray-500">
                                审核时间：{application.reviewedAt ? new Date(application.reviewedAt).toLocaleString() : 'N/A'}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {applications.length === 0 && (
                      <p className="text-gray-500">暂无招新申请</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
