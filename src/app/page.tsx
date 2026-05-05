'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';

export default function Home() {
  const router = useRouter();
  const [sessionId, setSessionId] = useState('');
  const [username, setUsername] = useState('');

  const createSession = () => {
    if (!username.trim()) {
      alert('请输入用户名');
      return;
    }
    const newSessionId = uuidv4().substring(0, 8);
    router.push(`/session/${newSessionId}?username=${encodeURIComponent(username)}&role=owner`);
  };

  const joinSession = () => {
    if (!username.trim() || !sessionId.trim()) {
      alert('请输入用户名和会话ID');
      return;
    }
    router.push(`/session/${sessionId}?username=${encodeURIComponent(username)}`);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 p-4">
      <div className="bg-gray-800 rounded-lg shadow-2xl p-8 w-full max-w-md">
        <h1 className="text-3xl font-bold text-center text-white mb-8">
          代码协作编辑器
        </h1>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              用户名
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="请输入您的用户名"
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="border-t border-gray-700 pt-6">
            <h2 className="text-lg font-semibold text-white mb-4">创建新会话</h2>
            <button
              onClick={createSession}
              className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md transition-colors"
            >
              创建会话
            </button>
          </div>

          <div className="border-t border-gray-700 pt-6">
            <h2 className="text-lg font-semibold text-white mb-4">加入现有会话</h2>
            <div className="space-y-4">
              <input
                type="text"
                value={sessionId}
                onChange={(e) => setSessionId(e.target.value)}
                placeholder="请输入会话ID"
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              <button
                onClick={joinSession}
                className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-md transition-colors"
              >
                加入会话
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
