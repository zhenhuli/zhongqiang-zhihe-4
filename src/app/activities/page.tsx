'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Activity } from '@/lib/types';

export default function ActivitiesPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      const response = await fetch('/api/activities');
      if (response.ok) {
        const data = await response.json();
        setActivities(data);
      }
    } catch (error) {
      console.error('获取活动列表失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const days = [];
    
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }
    
    return days;
  };

  const getActivitiesForDate = (date: Date) => {
    if (!date) return [];
    
    return activities.filter(activity => {
      const activityDate = new Date(activity.startTime);
      return activityDate.toDateString() === date.toDateString();
    });
  };

  const goToPrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">加载中...</div>
      </div>
    );
  }

  const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
  const days = getDaysInMonth(currentDate);

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">活动日历</h1>
          <div className="flex gap-4">
            <div className="flex bg-white rounded-lg border border-gray-300 overflow-hidden">
              <button
                onClick={() => setViewMode('list')}
                className={`px-4 py-2 text-sm font-medium ${
                  viewMode === 'list'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                列表视图
              </button>
              <button
                onClick={() => setViewMode('calendar')}
                className={`px-4 py-2 text-sm font-medium ${
                  viewMode === 'calendar'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                日历视图
              </button>
            </div>
            <Link
              href="/clubs"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              选择社团发起活动
            </Link>
          </div>
        </div>

        {viewMode === 'calendar' && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex justify-between items-center mb-6">
              <button
                onClick={goToPrevMonth}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <span className="text-xl">←</span>
              </button>
              <h2 className="text-xl font-semibold text-gray-900">
                {currentDate.getFullYear()}年 {monthNames[currentDate.getMonth()]}
              </h2>
              <button
                onClick={goToNextMonth}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <span className="text-xl">→</span>
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1">
              {weekDays.map((day, index) => (
                <div
                  key={index}
                  className="text-center py-2 font-medium text-gray-600"
                >
                  {day}
                </div>
              ))}
              
              {days.map((date, index) => (
                <div
                  key={index}
                  className={`min-h-24 border border-gray-200 p-1 ${
                    !date ? 'bg-gray-50' : 'bg-white'
                  }`}
                >
                  {date && (
                    <>
                      <div className="text-sm text-gray-600 mb-1">
                        {date.getDate()}
                      </div>
                      <div className="space-y-1">
                        {getActivitiesForDate(date).map((activity) => (
                          <Link
                            key={activity.id}
                            href={`/activities/${activity.id}`}
                            className="block p-1 bg-blue-100 text-blue-800 text-xs rounded hover:bg-blue-200 transition-colors truncate"
                          >
                            {activity.title}
                          </Link>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {viewMode === 'list' && (
          <div className="space-y-4">
            {activities.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg shadow-md">
                <p className="text-gray-500 text-lg">暂无活动</p>
              </div>
            ) : (
              activities
                .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
                .map((activity) => (
                  <div key={activity.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">{activity.title}</h3>
                        <div className="space-y-1 text-sm text-gray-600">
                          <p className="flex items-center">
                            <span className="mr-2">📅</span>
                            {new Date(activity.startTime).toLocaleString()} - {new Date(activity.endTime).toLocaleString()}
                          </p>
                          <p className="flex items-center">
                            <span className="mr-2">📍</span>
                            {activity.location}
                          </p>
                        </div>
                        {activity.description && (
                          <p className="mt-3 text-gray-600 line-clamp-2">{activity.description}</p>
                        )}
                      </div>
                      <Link
                        href={`/activities/${activity.id}`}
                        className="ml-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        查看详情
                      </Link>
                    </div>
                  </div>
                ))
            )}
          </div>
        )}
      </div>
    </main>
  );
}
