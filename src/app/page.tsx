'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import DirectoryTree from '@/components/DirectoryTree';
import RichTextEditor from '@/components/RichTextEditor';
import VersionPanel from '@/components/VersionPanel';
import OnlineUsers from '@/components/OnlineUsers';
import { AuthModal } from '@/components/AuthModal';
import { useCurrentUser } from '@/lib/useCurrentUser';
import { useWebSocket } from '@/lib/useWebSocket';
import { getDocument, updateDocument } from '@/lib/api';
import { 
  Document, 
  WSSyncContentMessage, 
  WSUserJoinMessage, 
  WSUserLeaveMessage, 
  WSUserCursorMessage,
  WSContentUpdateMessage,
  OnlineEditor
} from '@/types';

export default function Home() {
  const { user, loading: authLoading, isAuthenticated, refreshUser, logout } = useCurrentUser();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [document, setDocument] = useState<Document | null>(null);
  const [content, setContent] = useState('');
  const [docVersion, setDocVersion] = useState(1);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [directoryRefreshTrigger, setDirectoryRefreshTrigger] = useState(0);
  const [versionRefreshTrigger, setVersionRefreshTrigger] = useState(0);
  const [onlineEditors, setOnlineEditors] = useState<OnlineEditor[]>([]);
  const isInitialized = useRef(false);

  const {
    isConnected,
    connect: connectWebSocket,
    joinDocument,
    leaveDocument,
    updateCursor,
    updateContent,
  } = useWebSocket({
    onConnect: () => {
      console.log('WebSocket connected');
    },
    onDisconnect: () => {
      console.log('WebSocket disconnected');
    },
    onSyncContent: handleSyncContent,
    onUserJoin: handleUserJoin,
    onUserLeave: handleUserLeave,
    onUserCursor: handleUserCursor,
    onContentUpdate: handleContentUpdate,
  });

  function handleSyncContent(msg: WSSyncContentMessage) {
    setDocVersion(msg.version);
    setOnlineEditors(msg.editors);
    if (selectedDocId === msg.documentId) {
      if (msg.content !== content) {
        setContent(msg.content);
        setLastSaved(new Date());
      }
    }
  }

  function handleUserJoin(msg: WSUserJoinMessage) {
    setOnlineEditors(prev => {
      const filtered = prev.filter(e => e.userId !== msg.editor.userId);
      return [...filtered, msg.editor];
    });
  }

  function handleUserLeave(msg: WSUserLeaveMessage) {
    setOnlineEditors(prev => prev.filter(e => e.userId !== msg.userId));
  }

  function handleUserCursor(msg: WSUserCursorMessage) {
  }

  function handleContentUpdate(msg: WSContentUpdateMessage) {
    if (selectedDocId === msg.documentId && user && msg.userId !== user.id) {
      setContent(msg.content);
      setDocVersion(msg.version);
      setLastSaved(new Date());
    }
  }

  useEffect(() => {
    if (isAuthenticated && !isInitialized.current) {
      isInitialized.current = true;
      connectWebSocket();
    }
  }, [isAuthenticated, connectWebSocket]);

  const loadDocument = useCallback(async (docId: string) => {
    try {
      setLoading(true);
      const doc = await getDocument(docId);
      setDocument(doc);
      setContent(doc.content);
      setLastSaved(new Date(doc.updatedAt));
      setDocVersion(1);
    } catch (error) {
      console.error('加载文档失败:', error);
      alert('加载文档失败');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSelectDocument = useCallback(async (docId: string) => {
    if (selectedDocId && user) {
      leaveDocument(selectedDocId, user.id);
    }
    
    setSelectedDocId(docId);
    await loadDocument(docId);
    
    if (user) {
      joinDocument(docId, user);
    }
  }, [selectedDocId, user, loadDocument, leaveDocument, joinDocument]);

  const saveDocument = useCallback(async () => {
    if (!selectedDocId) return;

    try {
      setSaving(true);
      const updatedDoc = await updateDocument(selectedDocId, content);
      setDocument(updatedDoc);
      setLastSaved(new Date(updatedDoc.updatedAt));
    } catch (error) {
      console.error('保存文档失败:', error);
      alert('保存文档失败');
    } finally {
      setSaving(false);
    }
  }, [selectedDocId, content]);

  const handleContentChange = useCallback((newContent: string) => {
    setContent(newContent);
  }, []);

  const handleRestore = useCallback((restoredContent: string) => {
    setContent(restoredContent);
    setLastSaved(new Date());
  }, []);

  const triggerDirectoryRefresh = useCallback(() => {
    setDirectoryRefreshTrigger((prev) => prev + 1);
  }, []);

  const triggerVersionRefresh = useCallback(() => {
    setVersionRefreshTrigger((prev) => prev + 1);
  }, []);

  const formatDate = (date: Date | null) => {
    if (!date) return '';
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const handleAuthSuccess = useCallback(() => {
    refreshUser();
    connectWebSocket();
  }, [refreshUser, connectWebSocket]);

  if (authLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">📄 团队文档协作系统</h1>
          <p className="text-gray-600 text-lg">多人实时协作编辑，版本历史管理</p>
        </div>
        
        <div className="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full mx-4">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 text-center">
            欢迎使用文档协作系统
          </h2>
          
          <p className="text-gray-600 mb-6 text-center">
            请登录或注册以开始使用
          </p>
          
          <div className="space-y-4">
            <button
              onClick={() => setShowAuthModal(true)}
              className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors font-medium text-lg"
            >
              登录 / 注册
            </button>
          </div>
          
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h3 className="text-sm font-medium text-gray-700 mb-3">功能特性：</h3>
            <ul className="text-sm text-gray-600 space-y-2">
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                实时多人协作编辑
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                富文本编辑器
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                版本快照管理
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span>
                目录树结构
              </li>
            </ul>
          </div>
        </div>
        
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          onSuccess={handleAuthSuccess}
        />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      <header className="h-14 bg-gray-800 text-white flex items-center justify-between px-6 shadow-md">
        <div className="flex items-center gap-3">
          <div className="text-xl font-bold">📄 团队文档协作系统</div>
          {isConnected && (
            <span className="text-xs bg-green-600 px-2 py-0.5 rounded">在线</span>
          )}
        </div>
        <div className="flex items-center gap-4">
          {selectedDocId && user && (
            <OnlineUsers
              docId={selectedDocId}
              currentUserId={user.id}
              currentUserName={user.name}
              currentUserColor={user.color}
            />
          )}
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: user?.color || '#666' }}
            />
            <span className="text-sm">{user?.name || '加载中...'}</span>
          </div>
          <button
            onClick={logout}
            className="text-sm text-gray-300 hover:text-white transition-colors"
          >
            退出
          </button>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        <aside className="w-72 border-r border-gray-200 bg-gray-50 flex-shrink-0">
          <DirectoryTree
            onSelectDocument={handleSelectDocument}
            selectedDocId={selectedDocId}
            refreshTrigger={directoryRefreshTrigger}
          />
        </aside>

        <section className="flex-1 flex flex-col bg-white">
          {selectedDocId ? (
            <>
              <div className="h-12 border-b border-gray-200 flex items-center justify-between px-4 bg-gray-50">
                <div className="flex items-center gap-3">
                  <span className="text-lg font-medium text-gray-800">
                    📄 {document?.name || '无标题文档'}
                  </span>
                  {lastSaved && (
                    <span className="text-xs text-gray-500">
                      {saving ? '保存中...' : `上次保存: ${formatDate(lastSaved)}`}
                    </span>
                  )}
                  {docVersion > 1 && (
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                      v{docVersion}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={saveDocument}
                    disabled={saving || loading}
                    className="px-4 py-1.5 text-sm bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white rounded transition-colors"
                  >
                    💾 保存
                  </button>
                </div>
              </div>

              <div className="flex-1 p-4 overflow-hidden">
                {loading ? (
                  <div className="h-full flex items-center justify-center text-gray-500">
                    加载文档中...
                  </div>
                ) : (
                  <RichTextEditor
                    value={content}
                    onChange={handleContentChange}
                  />
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
              <div className="text-6xl mb-4">📝</div>
              <h2 className="text-xl font-medium mb-2">欢迎使用团队文档协作系统</h2>
              <p className="text-sm text-gray-400 mb-6">
                请从左侧选择一个文档，或创建新文档开始编辑
              </p>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg">
                  <span className="w-2 h-2 bg-green-500 rounded-full" />
                  <span>WebSocket 已连接</span>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-lg">
                  <span className="w-2 h-2 bg-blue-500 rounded-full" />
                  <span>用户: {user?.name}</span>
                </div>
              </div>
            </div>
          )}
        </section>

        <aside className="w-72 border-l border-gray-200 bg-gray-50 flex-shrink-0">
          <VersionPanel
            docId={selectedDocId}
            currentUser={user}
            onRestore={handleRestore}
            refreshTrigger={versionRefreshTrigger}
          />
        </aside>
      </main>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
}
