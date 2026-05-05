'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Club } from '@/lib/types';

export default function ClubsPage() {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClubs();
  }, []);

  const fetchClubs = async () => {
    try {
      const response = await fetch('/api/clubs');
      if (response.ok) {
        const data = await response.json();
        setClubs(data);
      }
    } catch (error) {
      console.error('获取社团列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个社团吗？')) return;
    
    try {
      const response = await fetch(`/api/clubs/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        setClubs(clubs.filter(club => club.id !== id));
      } else {
        const data = await response.json();
        alert(data.error || '删除失败');
      }
    } catch (error) {
      console.error('删除社团失败:', error);
      alert('删除失败');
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
          <h1 className="text-3xl font-bold text-gray-900">社团列表</h1>
          <Link
            href="/clubs/create"
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            创建新社团
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clubs.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-500 text-lg">暂无社团，点击上方按钮创建第一个社团</p>
            </div>
          ) : (
            clubs.map((club) => (
              <div key={club.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <h2 className="text-xl font-semibold text-gray-900">{club.name}</h2>
                    <span className="text-sm text-gray-500">
                      {new Date(club.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 mb-4 line-clamp-3">{club.description}</p>
                  
                  <div className="mb-4">
                    <h3 className="text-sm font-medium text-gray-700 mb-1">招新要求：</h3>
                    <p className="text-sm text-gray-600 line-clamp-2">{club.recruitmentRequirements || '暂无'}</p>
                  </div>

                  <div className="flex gap-2">
                    <Link
                      href={`/clubs/${club.id}`}
                      className="flex-1 bg-blue-100 text-blue-700 px-4 py-2 rounded-lg text-center hover:bg-blue-200 transition-colors"
                    >
                      查看详情
                    </Link>
                    <button
                      onClick={() => handleDelete(club.id)}
                      className="bg-red-100 text-red-700 px-4 py-2 rounded-lg hover:bg-red-200 transition-colors"
                    >
                      删除
                    </button>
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
