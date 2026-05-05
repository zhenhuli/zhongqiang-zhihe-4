'use client';

import { useState, useEffect, useCallback } from 'react';
import { VersionSnapshot, User } from '@/types';
import { getVersionSnapshots, createVersionSnapshot, restoreVersion } from '@/lib/api';
import { InputModal, ConfirmModal } from './Modal';

interface VersionPanelProps {
  docId: string | null;
  currentUser: User | null;
  onRestore: (content: string) => void;
  refreshTrigger: number;
}

type ModalType = 'create' | 'restore' | null;

export default function VersionPanel({ docId, currentUser, onRestore, refreshTrigger }: VersionPanelProps) {
  const [versions, setVersions] = useState<VersionSnapshot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [snapshotName, setSnapshotName] = useState('');
  const [selectedVersion, setSelectedVersion] = useState<VersionSnapshot | null>(null);
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fetchVersions = useCallback(async () => {
    if (!docId) {
      setVersions([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await getVersionSnapshots(docId);
      setVersions(data);
    } catch (err) {
      setError('加载版本列表失败');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [docId]);

  useEffect(() => {
    fetchVersions();
  }, [docId, refreshTrigger, fetchVersions]);

  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const handleCreateSnapshot = useCallback(() => {
    if (!docId) return;
    setActiveModal('create');
  }, [docId]);

  const submitCreateSnapshot = async () => {
    if (!docId || !snapshotName.trim() || !currentUser) return;

    try {
      setLoading(true);
      setError(null);
      await createVersionSnapshot(docId, snapshotName.trim(), currentUser);
      setSnapshotName('');
      setActiveModal(null);
      setSuccessMessage('版本快照保存成功！');
      await fetchVersions();
    } catch (err: any) {
      console.error('创建版本快照失败:', err);
      setError(err.message || '创建版本快照失败');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = useCallback((version: VersionSnapshot) => {
    setSelectedVersion(version);
    setActiveModal('restore');
  }, []);

  const submitRestore = async () => {
    if (!docId || !selectedVersion) return;

    try {
      setLoading(true);
      setError(null);
      const restoredDoc = await restoreVersion(docId, selectedVersion.id);
      onRestore(restoredDoc.content);
      setActiveModal(null);
      setSelectedVersion(null);
      setSuccessMessage('版本恢复成功！');
      await fetchVersions();
    } catch (err: any) {
      console.error('恢复版本失败:', err);
      setError(err.message || '恢复版本失败');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string | Date) => {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!docId) {
    return (
      <div className="h-full flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">版本历史</h3>
        </div>
        <div className="flex-1 flex items-center justify-center text-gray-500">
          <div className="text-center">
            <div className="text-4xl mb-2">📋</div>
            <p>请选择一个文档查看版本历史</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-800">版本历史</h3>
          <button
            onClick={handleCreateSnapshot}
            disabled={loading || !currentUser}
            className="px-3 py-1.5 text-sm bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded transition-colors flex items-center gap-1"
          >
            <span>💾</span>
            <span>保存快照</span>
          </button>
        </div>
        
        {successMessage && (
          <div className="p-2 bg-green-100 border border-green-300 text-green-700 rounded text-sm flex items-center gap-2">
            <span>✓</span>
            <span>{successMessage}</span>
          </div>
        )}
        
        {error && (
          <div className="p-2 bg-red-100 border border-red-300 text-red-700 rounded text-sm flex items-center gap-2">
            <span>✗</span>
            <span>{error}</span>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {loading && versions.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-gray-500">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              <p>加载中...</p>
            </div>
          </div>
        ) : versions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-gray-500">
            <div className="text-3xl mb-2">📭</div>
            <p className="mb-2 text-sm">暂无版本快照</p>
            <button
              onClick={handleCreateSnapshot}
              disabled={!currentUser}
              className="text-blue-500 hover:underline text-sm disabled:text-gray-400 disabled:no-underline"
            >
              点击创建第一个版本快照
            </button>
            <p className="mt-4 text-xs text-gray-400 text-center px-4">
              保存快照可以记录当前文档状态，<br/>方便以后查看和恢复
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="text-xs text-gray-400 px-2 mb-2">
              共 {versions.length} 个版本快照
            </div>
            {[...versions].reverse().map((version, index) => (
              <div
                key={version.id}
                className={`p-3 rounded border cursor-pointer transition-all ${
                  selectedVersion?.id === version.id
                    ? 'border-blue-500 bg-blue-50 shadow-sm'
                    : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                }`}
                onClick={() => setSelectedVersion(version)}
              >
                <div className="flex items-center justify-between">
                  <div className="font-medium text-gray-800 text-sm truncate flex items-center gap-1">
                    <span className="text-gray-400">#{versions.length - index}</span>
                    <span>{version.name}</span>
                  </div>
                  <span
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ backgroundColor: version.createdBy?.color || '#666' }}
                    title={version.createdBy?.name || '未知用户'}
                  />
                </div>
                <div className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                  <span>📅 {formatDate(version.createdAt)}</span>
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  👤 {version.createdBy?.name || '未知用户'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedVersion && activeModal !== 'restore' && (
        <div className="p-3 border-t border-gray-200 bg-gray-50">
          <div className="text-sm font-medium text-gray-700 mb-2 truncate">
            已选择: {selectedVersion.name}
          </div>
          <button
            onClick={() => handleRestore(selectedVersion)}
            disabled={loading}
            className="w-full px-3 py-2 text-sm bg-green-500 hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded transition-colors flex items-center justify-center gap-1"
          >
            <span>↩️</span>
            <span>{loading ? '恢复中...' : '恢复此版本'}</span>
          </button>
          <button
            onClick={() => setSelectedVersion(null)}
            className="w-full px-3 py-2 mt-1 text-sm text-gray-500 hover:text-gray-700 rounded transition-colors"
          >
            取消选择
          </button>
        </div>
      )}

      <InputModal
        isOpen={activeModal === 'create'}
        onClose={() => {
          setActiveModal(null);
          setSnapshotName('');
        }}
        onSubmit={(name) => {
          setSnapshotName(name);
          setTimeout(submitCreateSnapshot, 0);
        }}
        title="保存版本快照"
        placeholder="请输入版本名称（如：初始版本、修改后版本等）"
        submitLabel="保存快照"
      />

      <ConfirmModal
        isOpen={activeModal === 'restore'}
        onClose={() => setActiveModal(null)}
        onConfirm={submitRestore}
        title="确认恢复版本"
        message={
          selectedVersion
            ? `确定要恢复到版本 \"${selectedVersion.name}\" 吗？\n\n当前未保存的更改将丢失。`
            : '确定要恢复此版本吗？'
        }
        confirmLabel="确认恢复"
        cancelLabel="取消"
      />
    </div>
  );
}
