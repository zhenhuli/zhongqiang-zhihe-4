'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useSearchParams, useParams } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { io, Socket } from 'socket.io-client';
import Editor from '@monaco-editor/react';
import { User, HistoryEntry, UserRole } from '@/types';

export default function SessionPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const sessionId = params.sessionId as string;
  const username = searchParams.get('username') || '匿名用户';
  const role = searchParams.get('role') as UserRole || 'editor';
  
  const [socket, setSocket] = useState<Socket | null>(null);
  const [code, setCode] = useState('// 加载中...');
  const [language, setLanguage] = useState('javascript');
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showPermissions, setShowPermissions] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  
  const getUserId = () => {
    const storageKey = `code_collab_user_${sessionId}_${username}`;
    let userId = typeof window !== 'undefined' ? localStorage.getItem(storageKey) : null;
    if (!userId) {
      userId = uuidv4();
      if (typeof window !== 'undefined') {
        localStorage.setItem(storageKey, userId);
      }
    }
    return userId;
  };
  
  const userId = useRef<string | null>(null);
  const editorRef = useRef<any>(null);
  const isLocalChange = useRef(false);

  useEffect(() => {
    if (!userId.current) {
      userId.current = getUserId();
    }
    
    const currentUserId = userId.current;
    const newSocket = io('http://localhost:3005', {
      transports: ['websocket', 'polling']
    });

    newSocket.on('connect', () => {
      console.log('Connected to WebSocket server');
      setIsConnected(true);
      
      if (role === 'owner') {
        newSocket.emit('create-session', {
          sessionId,
          userId: currentUserId,
          username
        });
      } else {
        newSocket.emit('join-session', {
          sessionId,
          userId: currentUserId,
          username
        });
      }
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from WebSocket server');
      setIsConnected(false);
    });

    newSocket.on('session-created', (data: any) => {
      setCode(data.code);
      setLanguage(data.language);
      setUsers(data.users);
      setHistory(data.history);
      
      const owner = data.users.find((u: User) => u.id === currentUserId);
      if (owner) {
        setCurrentUser(owner);
      }
    });

    newSocket.on('session-joined', (data: any) => {
      setCode(data.code);
      setLanguage(data.language);
      setUsers(data.users);
      setHistory(data.history);
      setCurrentUser(data.currentUser);
    });

    newSocket.on('user-joined', (data: { user: User }) => {
      setUsers(prev => [...prev, data.user]);
    });

    newSocket.on('user-left', (data: { userId: string; username: string }) => {
      setUsers(prev => prev.filter(u => u.id !== data.userId));
    });

    newSocket.on('code-changed', (data: { userId: string; code: string; timestamp: number }) => {
      if (data.userId !== currentUserId) {
        isLocalChange.current = false;
        setCode(data.code);
      }
    });

    newSocket.on('language-changed', (data: { language: string }) => {
      setLanguage(data.language);
    });

    newSocket.on('permission-changed', (data: { targetUserId: string; newRole: UserRole; users: User[] }) => {
      setUsers(data.users);
      if (data.targetUserId === currentUserId) {
        setCurrentUser(prev => prev ? { ...prev, role: data.newRole } : null);
      }
    });

    newSocket.on('history', (data: { history: HistoryEntry[] }) => {
      setHistory(data.history);
    });

    newSocket.on('error', (data: { message: string }) => {
      setError(data.message);
    });

    setSocket(newSocket);

    return () => {
      newSocket.emit('leave-session', { sessionId, userId: currentUserId });
      newSocket.disconnect();
    };
  }, [sessionId, username, role]);

  const handleCodeChange = useCallback((value: string | undefined) => {
    if (value !== undefined && socket && currentUser && currentUser.role !== 'viewer') {
      isLocalChange.current = true;
      setCode(value);
      socket.emit('code-change', {
        sessionId,
        userId: userId.current,
        code: value,
        timestamp: Date.now()
      });
    }
  }, [socket, sessionId, currentUser]);

  const handleLanguageChange = (newLanguage: string) => {
    if (socket && currentUser && currentUser.role !== 'viewer') {
      setLanguage(newLanguage);
      socket.emit('language-change', {
        sessionId,
        userId: userId.current,
        language: newLanguage
      });
    }
  };

  const handlePermissionChange = (targetUserId: string, newRole: UserRole) => {
    if (socket && currentUser && currentUser.role === 'owner') {
      socket.emit('permission-change', {
        sessionId,
        targetUserId,
        newRole,
        requesterId: userId.current
      });
    }
  };

  const handleRestoreVersion = (historyId: string) => {
    if (socket && currentUser && currentUser.role !== 'viewer') {
      socket.emit('restore-version', {
        sessionId,
        historyId,
        userId: userId.current
      });
    }
  };

  const handleGetHistory = () => {
    if (socket) {
      socket.emit('get-history', { sessionId });
      setShowHistory(true);
    }
  };

  const copySessionId = () => {
    navigator.clipboard.writeText(sessionId).then(() => {
      alert('会话ID已复制到剪贴板');
    }).catch(() => {
      alert(`会话ID: ${sessionId}`);
    });
  };

  const getRoleBadgeClass = (role: UserRole) => {
    switch (role) {
      case 'owner':
        return 'bg-purple-600 text-white';
      case 'editor':
        return 'bg-green-600 text-white';
      case 'viewer':
        return 'bg-gray-600 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const getRoleText = (role: UserRole) => {
    switch (role) {
      case 'owner': return '所有者';
      case 'editor': return '可编辑';
      case 'viewer': return '只读';
      default: return role;
    }
  };

  const languages = [
    { value: 'javascript', label: 'JavaScript' },
    { value: 'typescript', label: 'TypeScript' },
    { value: 'python', label: 'Python' },
    { value: 'java', label: 'Java' },
    { value: 'cpp', label: 'C++' },
    { value: 'csharp', label: 'C#' },
    { value: 'html', label: 'HTML' },
    { value: 'css', label: 'CSS' },
    { value: 'json', label: 'JSON' },
    { value: 'sql', label: 'SQL' },
    { value: 'go', label: 'Go' },
    { value: 'rust', label: 'Rust' },
    { value: 'php', label: 'PHP' },
    { value: 'ruby', label: 'Ruby' },
    { value: 'swift', label: 'Swift' },
    { value: 'kotlin', label: 'Kotlin' },
  ];

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 p-4">
        <div className="bg-red-900 border border-red-700 rounded-lg p-8 max-w-md">
          <h2 className="text-2xl font-bold text-red-200 mb-4">错误</h2>
          <p className="text-red-100">{error}</p>
          <button
            onClick={() => window.location.href = '/'}
            className="mt-6 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md"
          >
            返回首页
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white">
      <header className="bg-gray-800 border-b border-gray-700 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-bold text-blue-400">代码协作编辑器</h1>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-400">会话ID:</span>
            <code className="bg-gray-700 px-2 py-1 rounded text-sm text-green-400">
              {sessionId}
            </code>
            <button
              onClick={copySessionId}
              className="text-sm text-blue-400 hover:text-blue-300"
            >
              复制
            </button>
          </div>
          <div className={`flex items-center space-x-2 ${isConnected ? 'text-green-400' : 'text-red-400'}`}>
            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400' : 'bg-red-400'}`}></span>
            <span className="text-sm">{isConnected ? '已连接' : '未连接'}</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-400">语言:</span>
            <select
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value)}
              disabled={currentUser?.role === 'viewer'}
              className="bg-gray-700 border border-gray-600 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            >
              {languages.map(lang => (
                <option key={lang.value} value={lang.value}>{lang.label}</option>
              ))}
            </select>
          </div>
          
          <button
            onClick={handleGetHistory}
            className="px-3 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm"
          >
            历史版本
          </button>
          
          {currentUser?.role === 'owner' && (
            <button
              onClick={() => setShowPermissions(!showPermissions)}
              className="px-3 py-1 bg-purple-600 hover:bg-purple-700 rounded text-sm"
            >
              权限管理
            </button>
          )}
          
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-400">用户:</span>
            <span className="bg-blue-600 text-white px-2 py-1 rounded text-sm">
              {currentUser?.username || username}
              <span className={`ml-2 px-1 rounded text-xs ${getRoleBadgeClass(currentUser?.role || 'viewer')}`}>
                {getRoleText(currentUser?.role || 'viewer')}
              </span>
            </span>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-64 bg-gray-800 border-r border-gray-700 p-4 overflow-y-auto">
          <h2 className="text-lg font-semibold mb-4 text-gray-300">在线用户</h2>
          <div className="space-y-2">
            {users.map(user => (
              <div
                key={user.id}
                className="flex items-center justify-between bg-gray-700 p-2 rounded"
              >
                <div className="flex items-center space-x-2">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: user.color }}
                  ></span>
                  <span className="text-sm">{user.username}</span>
                  {user.id === userId.current && <span className="text-xs text-blue-400">(你)</span>}
                </div>
                <span className={`px-1 rounded text-xs ${getRoleBadgeClass(user.role)}`}>
                  {getRoleText(user.role)}
                </span>
              </div>
            ))}
          </div>
          
          <div className="mt-6 pt-4 border-t border-gray-700">
            <h3 className="text-sm font-semibold text-gray-400 mb-2">说明</h3>
            <ul className="text-xs text-gray-500 space-y-1">
              <li>• 所有者: 拥有全部权限</li>
              <li>• 可编辑: 可以修改代码</li>
              <li>• 只读: 只能查看代码</li>
            </ul>
          </div>
        </aside>

        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-hidden">
            <Editor
              height="100%"
              language={language}
              value={code}
              onChange={handleCodeChange}
              theme="vs-dark"
              options={{
                fontSize: 14,
                minimap: { enabled: true },
                scrollBeyondLastLine: false,
                automaticLayout: true,
                wordWrap: 'on',
                readOnly: currentUser?.role === 'viewer',
                lineNumbers: 'on',
                renderLineHighlight: 'all',
                cursorBlinking: 'smooth',
                cursorStyle: 'line',
                smoothScrolling: true,
                padding: { top: 10 }
              }}
              onMount={(editor) => {
                editorRef.current = editor;
              }}
            />
          </div>
        </main>
      </div>

      {showHistory && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg w-full max-w-2xl max-h-96 overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-700">
              <h2 className="text-lg font-semibold">历史版本</h2>
              <button
                onClick={() => setShowHistory(false)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="p-4 overflow-y-auto max-h-80">
              {history.length === 0 ? (
                <p className="text-gray-400 text-center">暂无历史版本</p>
              ) : (
                <div className="space-y-2">
                  {history.slice().reverse().map((entry, index) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between bg-gray-700 p-3 rounded"
                    >
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-sm font-medium">{entry.username}</span>
                          <span className="text-xs text-gray-400">
                            {new Date(entry.timestamp).toLocaleString('zh-CN')}
                          </span>
                        </div>
                        <div className="text-xs text-gray-400 mt-1">
                          版本 {history.length - index}
                        </div>
                      </div>
                      {currentUser?.role !== 'viewer' && (
                        <button
                          onClick={() => handleRestoreVersion(entry.id)}
                          className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm"
                        >
                          恢复
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showPermissions && currentUser?.role === 'owner' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg w-full max-w-md">
            <div className="flex items-center justify-between p-4 border-b border-gray-700">
              <h2 className="text-lg font-semibold">权限管理</h2>
              <button
                onClick={() => setShowPermissions(false)}
                className="text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="p-4">
              <div className="space-y-3">
                {users.map(user => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between bg-gray-700 p-3 rounded"
                  >
                    <div className="flex items-center space-x-2">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: user.color }}
                      ></span>
                      <span className="text-sm">{user.username}</span>
                      {user.id === userId.current && <span className="text-xs text-blue-400">(你)</span>}
                    </div>
                    {user.role !== 'owner' ? (
                      <select
                        value={user.role}
                        onChange={(e) => handlePermissionChange(user.id, e.target.value as UserRole)}
                        className="bg-gray-600 border border-gray-500 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="editor">可编辑</option>
                        <option value="viewer">只读</option>
                      </select>
                    ) : (
                      <span className={`px-2 py-1 rounded text-xs ${getRoleBadgeClass(user.role)}`}>
                        {getRoleText(user.role)}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
