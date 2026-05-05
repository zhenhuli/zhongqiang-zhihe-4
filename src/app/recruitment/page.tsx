'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Recruitment } from '@/lib/types';

export default function RecruitmentPage() {
  const [recruitments, setRecruitments] = useState<Recruitment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecruitments();
  }, []);

  const fetchRecruitments = async () => {
    try {
      const response = await fetch('/api/recruitments');
      if (response.ok) {
        const data = await response.json();
        setRecruitments(data);
      }
    } catch (error) {
      console.error('获取招新公告失败:', error);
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

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">招新公告</h1>
          <Link
            href="/clubs"
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            选择社团发布招新
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {recruitments.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-500 text-lg">暂无招新公告</p>
            </div>
          ) : (
            recruitments.map((recruitment) => (
              <div key={recruitment.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <h2 className="text-xl font-semibold text-gray-900">{recruitment.title}</h2>
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      new Date(recruitment.deadline) > new Date()
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {new Date(recruitment.deadline) > new Date() ? '进行中' : '已截止'}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 mb-4 line-clamp-3">{recruitment.content}</p>
                  
                  <div className="mb-4">
                    <h3 className="text-sm font-medium text-gray-700 mb-1">报名要求：</h3>
                    <p className="text-sm text-gray-600 line-clamp-2">{recruitment.requirements || '暂无'}</p>
                  </div>

                  <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                    <span>发布于 {new Date(recruitment.createdAt).toLocaleDateString()}</span>
                    <span>截止日期：{new Date(recruitment.deadline).toLocaleDateString()}</span>
                  </div>

                  <div className="flex gap-2">
                    <Link
                      href={`/recruitment/${recruitment.id}`}
                      className="flex-1 bg-blue-100 text-blue-700 px-4 py-2 rounded-lg text-center hover:bg-blue-200 transition-colors"
                    >
                      查看详情并报名
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}
