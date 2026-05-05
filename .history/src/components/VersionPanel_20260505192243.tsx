'use client';

import { useState, useEffect, useCallback } from 'react';
import { VersionSnapshot, User } from '@/types';
import { getVersionSnapshots, createVersionSnapshot, restoreVersion } from '@/lib/api';
import { InputModal, ConfirmModal } from './Modal';

interface VersionPanelProps {
  docId: string | null;
  currentUser: User;
  onRestore: (content: string) => void;
  onRefresh: () => void;
}

type ModalType = 'create' | 'restore' | null;

export default function VersionPanel({ docId, currentUser, onRestore, onRefresh }: VersionPanelProps) {
  const [versions, setVersions] = useState<VersionSnapshot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [snapshotName, setSnapshotName] = useState('');
  const [selectedVersion, setSelectedVersion] = useState<VersionSnapshot | null>(null);
  const [activeModal, setActiveModal] = useState<ModalType>(null);

  const fetchVersions = async () => {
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
  };

  useEffect(() => {
    fetchVersions();
  }, [docId]);

  const handleCreateSnapshot = useCallback(() => {
    setActiveModal('create');
  }, []);

  const submitCreateSnapshot = async () => {
    if (!docId || !snapshotName.trim()) return;

    try {
      setLoading(true);
      await createVersionSnapshot(docId, snapshotName.trim(), currentUser);
      setSnapshotName('');
      setActiveModal(null);
      await fetchVersions();
      onRefresh();
    } catch (err) {
      console.error('创建版本快照失败:', err);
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
      const restoredDoc = await restoreVersion(docId, selectedVersion.id);
      onRestore(restoredDoc.content);
      setActiveModal(null);
      await fetchVersions();
      onRefresh();
    } catch (err) {
      console.error('恢复版本失败:', err);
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
      <div className="h-full flex items-center justify-center text-gray-500">
        请选择一个文档查看版本历史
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
            className="px-3 py-1.5 text-sm bg-blue-500 hover:bg-blue-600 text-white rounded transition-colors"
          >
            + 保存快照
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {loading && versions.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-gray-500">
            加载中...
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-32 text-red-500">
            {error}
          </div>
        ) : versions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-gray-500">
            <p className="mb-2">暂无版本快照</p>
            <button
              onClick={handleCreateSnapshot}
              className="text-blue-500 hover:underline text-sm"
            >
              创建第一个版本快照
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {[...versions].reverse().map((version) => (
              <div
                key={version.id}
                className={`p-3 rounded border cursor-pointer transition-colors ${
                  selectedVersion?.id === version.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                }`}
                onClick={() => setSelectedVersion(version)}
              >
                <div className="flex items-center justify-between">
                  <div className="font-medium text-gray-800 text-sm truncate">
                    {version.name}
                  </div>
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: version.createdBy.color }}
                    title={version.createdBy.name}
                  />
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {formatDate(version.createdAt)}
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  由 {version.createdBy.name} 创建
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedVersion && activeModal !== 'restore' && (
        <div className="p-3 border-t border-gray-200 bg-gray-50">
          <div className="text-sm font-medium text-gray-700 mb-2">
            已选择: {selectedVersion.name}
          </div>
          <button
            onClick={() => handleRestore(selectedVersion)}
            disabled={loading}
            className="w-full px-3 py-2 text-sm bg-green-500 hover:bg-green-600 disabled:bg-gray-300 text-white rounded transition-colors"
          >
            {loading ? '恢复中...' : '恢复此版本'}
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
          submitCreateSnapshot();
        }}
        title="保存版本快照"
        placeholder="请输入版本名称（如：初始版本）"
        submitLabel="保存"
      />

      <ConfirmModal
        isOpen={activeModal === 'restore'}
        onClose={() => setActiveModal(null)}
        onConfirm={submitRestore}
        title="确认恢复版本"
        message={
          selectedVersion
            ? `确定要恢复到版本 \"${selectedVersion.name}\" 吗？当前未保存的更改将丢失。`
            : '确定要恢复此版本吗？'
        }
        confirmLabel="恢复"
        cancelLabel="取消"
      />
    </div>
  );
}
