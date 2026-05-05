'use client';

import { useState, useCallback } from 'react';
import DirectoryTree from '@/components/DirectoryTree';
import RichTextEditor from '@/components/RichTextEditor';
import VersionPanel from '@/components/VersionPanel';
import OnlineUsers from '@/components/OnlineUsers';
import { useCurrentUser } from '@/lib/useCurrentUser';
import { getDocument, updateDocument } from '@/lib/api';
import { Document } from '@/types';

const AUTOSAVE_INTERVAL = 30000;

export default function Home() {
  const currentUser = useCurrentUser();
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [document, setDocument] = useState<Document | null>(null);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [directoryRefreshTrigger, setDirectoryRefreshTrigger] = useState(0);
  const [versionRefreshTrigger, setVersionRefreshTrigger] = useState(0);

  const loadDocument = useCallback(async (docId: string) => {
    try {
      setLoading(true);
      const doc = await getDocument(docId);
      setDocument(doc);
      setContent(doc.content);
      setLastSaved(new Date(doc.updatedAt));
    } catch (error) {
      console.error('加载文档失败:', error);
      alert('加载文档失败');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSelectDocument = useCallback(async (docId: string) => {
    setSelectedDocId(docId);
    await loadDocument(docId);
  }, [loadDocument]);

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

  return (
    <div className="h-screen flex flex-col">
      <header className="h-14 bg-gray-800 text-white flex items-center justify-between px-6 shadow-md">
        <div className="flex items-center gap-3">
          <div className="text-xl font-bold">📄 团队文档协作系统</div>
        </div>
        <div className="flex items-center gap-4">
          {selectedDocId && currentUser.id && (
            <OnlineUsers
              docId={selectedDocId}
              currentUserId={currentUser.id}
              currentUserName={currentUser.name}
              currentUserColor={currentUser.color}
            />
          )}
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: currentUser.color || '#666' }}
            />
            <span className="text-sm">{currentUser.name || '加载中...'}</span>
          </div>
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
              <p className="text-sm text-gray-400">
                请从左侧选择一个文档，或创建新文档开始编辑
              </p>
            </div>
          )}
        </section>

        <aside className="w-72 border-l border-gray-200 bg-gray-50 flex-shrink-0">
          <VersionPanel
            docId={selectedDocId}
            currentUser={currentUser}
            onRestore={handleRestore}
            onRefresh={triggerVersionRefresh}
          />
        </aside>
      </main>
    </div>
  );
}
