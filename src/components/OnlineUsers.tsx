'use client';

import { useEffect, useState } from 'react';
import { OnlineEditor } from '@/types';
import { getOnlineEditors, joinDocument, leaveDocument } from '@/lib/api';

interface OnlineUsersProps {
  docId: string | null;
  currentUserId: string;
  currentUserName: string;
  currentUserColor: string;
}

const POLL_INTERVAL = 2000;

export default function OnlineUsers({
  docId,
  currentUserId,
  currentUserName,
  currentUserColor,
}: OnlineUsersProps) {
  const [onlineEditors, setOnlineEditors] = useState<OnlineEditor[]>([]);
  const [error, setError] = useState<string | null>(null);

  const fetchOnlineEditors = async () => {
    if (!docId) {
      setOnlineEditors([]);
      return;
    }

    try {
      const editors = await getOnlineEditors(docId);
      setOnlineEditors(editors);
      setError(null);
    } catch (err) {
      setError('获取在线用户失败');
      console.error(err);
    }
  };

  useEffect(() => {
    if (!docId) {
      setOnlineEditors([]);
      return;
    }

    const handleJoin = async () => {
      try {
        await joinDocument(currentUserId, docId, currentUserName, currentUserColor);
        await fetchOnlineEditors();
      } catch (err) {
        console.error('加入文档失败:', err);
      }
    };

    handleJoin();

    const interval = setInterval(fetchOnlineEditors, POLL_INTERVAL);

    return () => {
      clearInterval(interval);
      leaveDocument(currentUserId, docId).catch(console.error);
    };
  }, [docId, currentUserId, currentUserName, currentUserColor]);

  const otherEditors = onlineEditors.filter((e) => e.userId !== currentUserId);

  return (
    <div className="flex items-center gap-2">
      {otherEditors.length > 0 && (
        <>
          <div className="flex -space-x-2">
            {otherEditors.slice(0, 3).map((editor) => (
              <div
                key={editor.userId}
                className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-medium border-2 border-white"
                style={{ backgroundColor: editor.userColor }}
                title={editor.userName}
              >
                {editor.userName.charAt(0).toUpperCase()}
              </div>
            ))}
            {otherEditors.length > 3 && (
              <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-medium bg-gray-400 border-2 border-white">
                +{otherEditors.length - 3}
              </div>
            )}
          </div>
          <span className="text-sm text-gray-500">
            {otherEditors.length} 人正在编辑
          </span>
        </>
      )}
      {otherEditors.length === 0 && docId && (
        <span className="text-sm text-gray-400">
          仅你一人编辑
        </span>
      )}
    </div>
  );
}
